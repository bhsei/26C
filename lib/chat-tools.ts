import prisma from "@/lib/prisma";
import { settleUnavailableOrders } from "@/lib/order-lifecycle";
import type { ToolDefinition } from "@/lib/ollama";
import { forecastHallScope } from "@/lib/access-scope";
import { loadForecastDay } from "@/lib/surplus-dashboard";
import { addDays, campusDay, categoryLabel, formatDay, serviceLabel, CAMPUS_TIME_ZONE } from "@/lib/surplus-forecast";
import { allergenExclusionWhere, campusTime, describeAllergens, formatPickupWindow, ORDER_STATUS_MEANING, pickupWindowState } from "@/lib/chat-grounding";
import type { Allergen, Role, User } from "../app/generated/prisma/client";

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const ALLERGENS = new Set(["GLUTEN", "MILK", "EGGS", "FISH", "SHELLFISH", "TREE_NUTS", "PEANUTS", "WHEAT", "SOY", "SESAME"]);

// Tools the chatbot can call. Keep results compact — small local models lose
// track when fed long payloads.
export const chatTools: ToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "get_current_time",
      description: "Get the current date and time on the campus clock (Asia/Shanghai). Use for any question about the time, today's date, or how long is left before a deadline.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "list_dining_halls",
      description: "List all campus dining halls with their addresses and how many meals each currently has available.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "get_available_listings",
      description: "Get meals currently available for reservation: food name, description, allergens, price, discount, remaining quantity, pickup window, and dining hall with its address. When allergens are excluded, meals with no recorded allergen information are left out, as in the marketplace filter. Only call this once per question and reason over the results.",
      parameters: {
        type: "object",
        properties: {
          dining_hall: { type: "string", description: "Optional dining hall name (partial match, e.g. 'Main' or '2nd')." },
          exclude_allergens: {
            type: "array",
            items: { type: "string" },
            description: `Optional allergens to exclude, from: ${[...ALLERGENS].join(", ")}.`,
          },
        },
        required: [],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_my_orders",
      description: "Get the signed-in user's own recent orders: meal, dining hall and its address (the pickup location), status and what it means, pickup code (only when reserved), pickup window and whether it is open now, price, and any refund. Only the signed-in user's orders are available.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
];

// Offered to staff and campus administrators only (REQ-FUNC-021, REQ-FUNC-028).
const surplusForecastTool: ToolDefinition = {
  type: "function",
  function: {
    name: "get_surplus_forecast",
    description: "Get the surplus forecast: expected leftover meals by dining hall, service, and food for today or tomorrow, with the range and how many fewer meals could be prepared. Forecasts are suggestions from a statistical baseline.",
    parameters: {
      type: "object",
      properties: {
        day: { type: "string", enum: ["today", "tomorrow"], description: "Which day. Default: tomorrow." },
        dining_hall: { type: "string", description: "Optional dining hall name (partial match). Staff always get their own hall." },
      },
      required: [],
    },
  },
};

/** The tools offered to a role: students do not get the surplus forecast. */
export function chatToolsFor(role: Role): ToolDefinition[] {
  return role === "STUDENT" ? chatTools : [...chatTools, surplusForecastTool];
}

export async function executeChatTool(name: string, args: Record<string, unknown>, user: User): Promise<string> {
  switch (name) {
    case "get_current_time": {
      const now = new Date();
      return JSON.stringify({
        iso: now.toISOString(),
        campusTime: campusTime(now, { weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" }),
        timezone: CAMPUS_TIME_ZONE,
      });
    }

    case "list_dining_halls": {
      await settleUnavailableOrders();
      const now = new Date();
      const halls = await prisma.diningHall.findMany({
        select: {
          name: true,
          address: true,
          listings: {
            where: { status: "ACTIVE", quantityRemaining: { gt: 0 }, pickupWindowEnd: { gt: now } },
            select: { quantityRemaining: true },
          },
        },
        orderBy: { name: "asc" },
      });
      return JSON.stringify(
        halls.map((hall) => ({
          name: hall.name,
          address: hall.address,
          mealsAvailable: hall.listings.reduce((total, listing) => total + listing.quantityRemaining, 0),
        })),
      );
    }

    case "get_available_listings": {
      await settleUnavailableOrders();
      const now = new Date();
      const hallFilter = typeof args.dining_hall === "string" && args.dining_hall.trim() ? args.dining_hall.trim() : null;
      const requested = Array.isArray(args.exclude_allergens) ? args.exclude_allergens.filter((a): a is string => typeof a === "string") : [];
      const unknown = requested.filter((a) => !ALLERGENS.has(a.toUpperCase()));
      if (unknown.length) return JSON.stringify({ error: `Cannot filter unsupported allergen name(s): ${unknown.join(", ")}. Ask the user to check listing information and contact staff.` });
      const excluded = requested.map((a) => a.toUpperCase() as Allergen);

      const listings = await prisma.listing.findMany({
        where: {
          status: "ACTIVE",
          quantityRemaining: { gt: 0 },
          pickupWindowEnd: { gt: now },
          ...(hallFilter ? { diningHall: { name: { contains: hallFilter, mode: "insensitive" } } } : {}),
          ...allergenExclusionWhere(excluded),
        },
        include: { food: true, diningHall: { select: { name: true, address: true } } },
        orderBy: { pickupWindowEnd: "asc" },
        take: 12,
      });

      const exclusionNote = excluded.length
        ? "Meals with no recorded allergen information were left out, because missing data is not proof that a meal is safe."
        : undefined;
      if (!listings.length) return exclusionNote ? `No meals match those criteria right now. ${exclusionNote}` : "No meals match those criteria right now.";
      const meals = listings.map((listing) => ({
        meal: listing.food.name,
        description: listing.food.description,
        allergens: describeAllergens(listing.food.allergens),
        diningHall: listing.diningHall.name,
        address: listing.diningHall.address,
        price: money(listing.priceCents),
        regularPrice: money(listing.originalPriceCents),
        discount: `${listing.discountRate}% off`,
        remaining: listing.quantityRemaining,
        pickupWindow: formatPickupWindow(listing.pickupWindowStart, listing.pickupWindowEnd),
        pickupWindowNow: pickupWindowState(listing.pickupWindowStart, listing.pickupWindowEnd, now),
      }));
      return JSON.stringify(exclusionNote ? { note: exclusionNote, meals } : meals);
    }

    case "get_my_orders": {
      await settleUnavailableOrders();
      const now = new Date();
      const orders = await prisma.order.findMany({
        where: { studentId: user.id },
        include: { listing: { include: { food: { select: { name: true } }, diningHall: { select: { name: true, address: true } } } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      });
      if (!orders.length) return "The signed-in user has no orders yet.";
      return JSON.stringify({
        campusTimeNow: campusTime(now),
        orders: orders.map((order) => ({
          meal: order.listing.food.name,
          diningHall: order.listing.diningHall.name,
          pickupLocation: order.listing.diningHall.address,
          status: order.status,
          statusMeaning: ORDER_STATUS_MEANING[order.status],
          price: money(order.finalPriceCents * order.quantity + order.platformFeeCents + order.serviceFeeCents),
          pickupCode: order.status === "RESERVED" ? order.pickupCode : undefined,
          pickupWindow: formatPickupWindow(order.pickupWindowStart, order.pickupWindowEnd),
          pickupWindowNow: order.status === "RESERVED" || order.status === "PENDING_PAYMENT" ? pickupWindowState(order.pickupWindowStart, order.pickupWindowEnd, now) : undefined,
          pickedUpAt: order.pickedUpAt ? campusTime(order.pickedUpAt) : undefined,
          refund: order.refundedAt ? money(order.refundAmountCents ?? 0) : undefined,
        })),
      });
    }

    case "get_surplus_forecast": {
      // The same scope as the forecast pages (D-2): staff see their own hall, administrators any hall.
      if (user.role === "STUDENT") return "Surplus forecasts are only available to dining hall staff and campus administrators.";
      const hallName = user.role === "ADMIN" && typeof args.dining_hall === "string" ? args.dining_hall.trim() : "";
      let requestedHallId: string | null = null;
      if (hallName) {
        // Matched in code, not with SQL LIKE, so "%" and "_" are plain characters; an exact name wins.
        const needle = hallName.toLowerCase();
        const all = await prisma.diningHall.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
        const matches = all.filter((hall) => hall.name.toLowerCase() === needle);
        const found = matches.length ? matches : all.filter((hall) => hall.name.toLowerCase().includes(needle));
        if (found.length === 0) return `No dining hall matches "${hallName}".`;
        if (found.length > 1) return `"${hallName}" matches several dining halls: ${found.map((hall) => hall.name).join("; ")}. Ask which one is meant.`;
        requestedHallId = found[0].id;
      }
      const scope = forecastHallScope(user, requestedHallId);
      if (!scope) return "This account is not assigned to a dining hall, so there is no forecast to show.";
      const today = campusDay(new Date());
      const day = args.day === "today" ? today : addDays(today, 1);
      const halls = await loadForecastDay(prisma, scope, day);
      return JSON.stringify({
        day: formatDay(day, { weekday: "long", month: "short", day: "numeric" }),
        about: "Median leftovers of the same weekday in the last 4 weeks. A suggestion: staff decide how much to prepare.",
        diningHalls: halls.map((hall) =>
          !hall.enabled
            ? { diningHall: hall.name, forecasting: "off (the hall has not turned forecasting on)" }
            : {
                diningHall: hall.name,
                expectedLeftoverMeals: hall.items.reduce((total, item) => total + item.meals, 0),
                items: hall.items.length
                  ? hall.items.map((item) => ({
                      service: serviceLabel[item.service],
                      food: categoryLabel[item.category],
                      expectedLeftoverMeals: item.meals,
                      range: `${item.low}-${item.high}`,
                      couldPrepareFewer: item.reduction,
                      risk: item.risk.toLowerCase(),
                    }))
                  : "No forecast yet: fewer than 2 weeks of production logs.",
              },
        ),
      });
    }

    default:
      return `Unknown tool: ${name}`;
  }
}
