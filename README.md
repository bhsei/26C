# SecondHelping

![Second Helping Logo](docs/SecondHelpingLogo.png)

SecondHelping is a campus surplus-food marketplace. Dining hall staff post closing bags at a discount; students browse meals, filter by dining hall and allergens, reserve food, and show a pickup code to staff.

Developed by: [Bianca Zavadisk](https://github.com/bianca-zavadisk), [Gabriel Ferreira Silva](https://github.com/GabrielFerSilva), [Geming Wu](https://github.com/Darkness-H), Marwen Jadlaoui and [Zamo Rzgar Ahmed](https://github.com/ZamoRzgar). Made for the 2026/Fall-Winter Software Engineering Lecture taught at Beihang University (BUAA).

## Current features

- Student sign-up and login, with hashed passwords and database-backed sessions.
- Role-based access: students use `/student`; dining hall staff members use `/merchant`.
- Unauthenticated visitors to either dashboard are redirected to the login page at `/`.
- Staff can publish a closing bag with quantity, regular price, discount, allergens, and pickup window.
- Staff may opt a listing into rule-based automatic discounts; the scheduler can lower its price in 5-point steps when demand lags, with the same price shown to every shopper and an 80% maximum discount.
- Staff members can match a meal photo to an existing food catalog item while preparing a listing.
- Students can filter available meals by dining hall and allergens, then reserve a meal.
- Each reservation has a pickup code. Staff can confirm pickup from the dashboard.
- The food team dashboard summarizes rescued meals, orders, and student savings.

This is a prototype: payments and refunds are simulated, notifications are in-app, and staff confirm pickups by entering the student's pickup code in the dashboard.

## Tech stack

- Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS 4
- PostgreSQL 16 via Docker Compose
- Prisma 7
- Node.js 20 or newer and pnpm

## Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create `.env` from `.env.example`, then set `DATABASE_URL` and replace `CRON_SECRET` with a random secret. The example database values work with the included Docker Compose configuration.

   ```bash
   copy .env.example .env
   ```

3. Start PostgreSQL:

   ```bash
   docker compose up -d
   ```

   The database port is published on `127.0.0.1` only (`POSTGRES_BIND_ADDRESS`), so other machines cannot reach it.

4. Apply the committed database migrations and generate Prisma Client:

   ```bash
   pnpm db:migrate
   pnpm db:generate
   ```

   The migration `20261130120000_add_rescue_and_roadmap_tables` creates the rescue-routing and roadmap tables that earlier migrations were missing. If your local database already has those tables (for example because it was built with `prisma db push`), `pnpm db:migrate` will fail on it. Recreate the local database instead; this deletes its data:

   ```bash
   docker compose down -v
   docker compose up -d
   pnpm db:migrate
   pnpm db:seed
   ```

   Before deploying an existing database, hash any legacy plaintext passwords once:

   ```bash
   pnpm db:migrate-passwords
   ```

   Confirm the command reports that zero unhashed passwords remain. New demo accounts are seeded with hashed passwords.

5. Load demo records:

   ```bash
   pnpm db:seed
   ```

   **The seed deletes existing orders, sessions, listings, foods, users, and dining halls before recreating demo data.** Do not run it against data you need to keep.

6. Start the app:

   ```bash
   pnpm dev
   ```

   Open [http://localhost:3000](http://localhost:3000). `pnpm dev` also starts the scheduler (`cron.js`), which every minute sends `POST /api/scheduler/tick` to `APP_BASE_URL` (default `http://localhost:3000`) with the `CRON_SECRET` header. The tick settles orders, reviews automatic discounts, sends pickup reminders, records the impact of new pickups, deletes expired sessions and notifications older than 90 days, and writes today's and tomorrow's surplus forecasts for the dining halls that opted in.

   **Updating an existing local database.** After pulling a version that adds a migration (for example `20261209120000_add_surplus_forecasting`, which adds surplus forecasting and the campus administrator role), run `pnpm db:migrate` first and then `pnpm db:seed` to get the new demo data and accounts. The migration alone keeps your data: existing halls start with forecasting off, and no administrator account exists until you seed.

## Sign-in and demo accounts

New accounts created at `/signup` are student accounts. Staff member and campus administrator accounts must be provisioned separately. After seeding, these local demo accounts are available:

| Role | Email | Password |
|---|---|---|
| Student | `stu1@buaa.test` | `studentstudent` |
| Main Dining Hall staff member | `sup1@buaa.test` | `adminadmin` |
| 2nd Dining Hall staff member | `sup2@buaa.test` | `adminadmin` |
| Campus administrator (read-only) | `admin@buaa.test` | `adminadmin` |

These credentials are for local development only. Change or remove them before deploying the app. Login rejects accounts whose password has not been migrated to scrypt.

## Main routes

| Route | Purpose |
|---|---|
| `/` | Log in |
| `/signup` | Create a student account |
| `/student` | Browse and filter closing bags, reserve meals, and view pickup codes |
| `/merchant` | Dining hall staff dashboard: post bags and confirm pickups |
| `/forecast` | Staff: the hall's surplus forecast, the forecasting on/off switch, and the daily production log |
| `/admin` | Campus administrator: read-only campus dashboard of every dining hall, with a filter by hall (`?hall=`) |

## Surplus forecasting

Each dining hall can opt in on `/forecast` (off by default). Staff log every service after it ends: meals prepared (from the kitchen's production sheet), meals sold at regular price (from the till's end-of-service report), and the leftovers, optionally weighed. For the halls that opted in, the scheduler forecasts today's and tomorrow's leftovers per meal service and food category: the median of the same weekday in the previous four weeks (so one mistyped log does not drag it), with the lowest and highest of those weeks as the range. When tomorrow looks high-risk, the hall's staff get one notification. Forecasts are suggestions only; they never publish or change listings, prices, or rescue routes, and staff review the numbers before acting on them.

The method is a statistical baseline, not a trained model, and the dashboards compare it with the naive forecast "same weekday last week" over the last 28 days. The seeded production history, weather, and campus events are synthetic demo data, and the dashboards say so. See REQ-FUNC-021, 027, and 028 in `docs/SRS.md` and packet 3.3-D in `docs/SAD.md`.

## AI chatbot (Ollama)

Signed-in users get a floating chat assistant (bottom-right ✳ bubble) that answers general questions and queries live app data — available meals, dining halls, the user's orders and pickup codes, and the current time — through local tool calls. Staff members and campus administrators can also ask about the surplus forecast; staff only get their own hall.

The assistant runs against a local [Ollama](https://ollama.com) server, so no API key is needed:

1. Install Ollama, then pull a tool-capable model (`qwen2:7b` is the default — `llama3.2` also works but follows instructions less reliably):

   ```bash
   ollama pull qwen2:7b
   ```

2. Make sure the server is running (`ollama serve`, usually automatic after install) and set these in `.env` (defaults shown):

   ```bash
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=qwen2:7b
   ```

3. Restart `pnpm dev`. Open any dashboard page while signed in and click the ✳ bubble.

Requests are handled by `app/api/chat/route.ts` (login required). Tool definitions and their database queries live in `lib/chat-tools.ts`; the Ollama client and tool-calling loop are in `lib/ollama.ts`. If Ollama is not running, the widget shows a friendly error and the rest of the app is unaffected.

## Listing input by image and voice (Ollama)

Staff members can upload a meal photo from **Publish Listings** and select **Process** to suggest a matching existing food catalog item. Image processing only changes the Food selector.

Staff members can also select **Start voice input**, allow microphone access, and describe a meal listing for up to 60 seconds. The local speech model transcribes the recording, then the local text model extracts the catalog food, portion quantity, regular price, discount, and pickup times when they are clearly spoken. Only those fields are filled; missing or uncertain details and existing manually entered values are left alone. Review the transcript and form, correct any mistakes, and publish with the form button. Neither recording nor transcript is saved by the app. If voice processing is unavailable, the manual form and image matcher remain available.

Both AI paths run locally through Ollama. The image matcher also requires Python 3.10+ with Pillow on the application server:

```bash
python3 -m pip install -r requirements.txt
```

Every AI request answers within 60 seconds: if the model is slower, the assistant shows a fallback message and the manual form stays available. The first image after the vision model loads can take longer and may time out; try again once the model is loaded.

Pull the models:

```bash
ollama pull qwen2.5vl:3b
ollama pull frozenlab/qwen3-asr:0.6b
```

Set these in `.env` (defaults shown):

```bash
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_VISION_MODEL=qwen2.5vl:3b
OLLAMA_ASR_MODEL=frozenlab/qwen3-asr:0.6b
```

`OLLAMA_VISION_MODEL` is separate from `OLLAMA_MODEL`, which configures the text assistant. `OLLAMA_ASR_MODEL` configures local speech recognition, while the text model interprets the recognized listing details. The image API runs `app/scripts/classify_meal.py`; on Windows it calls `python` from `PATH`, or you can set `PYTHON_PATH` to the Python executable. The image endpoint accepts JPEG, PNG, WebP, and GIF images up to 10 MB. The uploaded image and generated catalog file are held in a temporary directory and removed after processing. Voice recordings are converted to WAV in the browser and sent only to the configured local Ollama service.

## Inspect PostgreSQL data with Prisma Studio

With PostgreSQL running and `DATABASE_URL` configured, start Prisma Studio:

```bash
pnpm prisma studio
```

Studio opens a browser interface for the current database. Browse models such as `DiningHall`, `Food`, `Listing`, `Order`, `User`, and `AuthSession`. Food names, descriptions, and allergens belong to `Food`; each listing references one food record. Session tokens are stored as hashes. Avoid editing relational records in Studio unless you understand their required relations.

## Common commands

```bash
# Start or stop PostgreSQL (the regular stop preserves its data)
docker compose up -d
docker compose down

# Apply committed migrations to a database
pnpm db:migrate

# Create and apply a migration during development after editing schema.prisma
pnpm prisma migrate dev --name describe_the_change

# Regenerate Prisma Client after schema changes
pnpm db:generate

# Recreate demo records (deletes current app records)
pnpm db:seed

# Open the database browser
pnpm prisma studio

# Run lint checks
pnpm lint

# Check that the migrations produce prisma/schema.prisma (exit code 2 means they differ)
pnpm db:check-drift
```

## Tests

```bash
# Unit tests of the pure rule modules (no database needed)
pnpm test

# Integration tests against a migrated database (DATABASE_URL)
pnpm test:integration

# HTTP smoke tests against a running app on the same database
E2E_BASE_URL=http://127.0.0.1:3000 CRON_SECRET=<the server's secret> pnpm test:e2e
```

The integration and end-to-end suites create their own uniquely named records and delete them afterwards. Run them against a disposable database anyway: the code under test (settlement, reminder sweeps, retention) acts on every row. CI runs all three suites on a clean database.

## Project structure

```text
app/
  actions.ts             Marketplace server actions
  auth-actions.ts        Login, signup, and logout actions
  api/chat/route.ts      AI assistant endpoint (login required)
  api/food-image-match/route.ts  Staff meal-image matching endpoint
  api/scheduler/tick/route.ts  Scheduler tick (POST, protected by CRON_SECRET)
  components/ChatWidget.tsx  Floating assistant chat bubble
  components/FoodImageMatcher.tsx  Meal photo upload and food selector
  merchant/page.tsx      Dining hall staff dashboard
  forecast/page.tsx      Staff surplus forecast and production log
  admin/page.tsx         Campus administrator dashboard (read-only)
  forecast-actions.ts    Forecasting opt-in and production-log actions
  components/SurplusDashboardView.tsx, SurplusChart.tsx  Shared forecast dashboard and chart
  notifications/actions/ Notifications engine
  signup/page.tsx        Student registration
  student/page.tsx       Student marketplace
  page.tsx               Login page
  scripts/classify_meal.py  Local Ollama vision-model catalog matcher
  generated/prisma/      Generated Prisma Client (do not edit by hand)
lib/
  access-scope.ts        Which orders and notifications each user may see or change
  auth.ts                Database-backed session helpers and route guards
  chat-tools.ts          Assistant tool definitions and database queries
  listings.ts            Listing publication without duplicates
  ollama.ts              Local Ollama client with tool-calling loop and time budget
  password.ts            Password hashing and verification
  prisma.ts              Prisma client singleton
  reminders.ts           Pickup reminders, sent exactly once
  retention.ts           Deletion of expired sessions and old notifications
  surplus-forecast.ts    Baseline surplus forecast, backtest, and production-log rules (pure)
  surplus-engine.ts      Forecast generation and production-log storage
  surplus-dashboard.ts   Read model of the forecast dashboards
tests/
  integration/           Database tests: access control, concurrency, data lifecycle, surplus forecast
  e2e/                   HTTP smoke tests against a running app
prisma/
  migrations/            Database migration history
  schema.prisma          DiningHall, Food, Listing, Order, User, and AuthSession models
  seed.ts                Destructive local demo-data seed
prisma7.config.ts        Prisma 7 schema, migration, seed, and datasource config
```


