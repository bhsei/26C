-- Creates the tables and enums that prisma/schema.prisma defines but no earlier
-- migration created (SAD deviation D-1): rescue routing, the listing event log,
-- and the forward-provisioned roadmap tables. RescueDispatch also gets the
-- nullable listingId foreign key (SAD review finding 16).

-- CreateEnum
CREATE TYPE "DraftStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "MediaKind" AS ENUM ('IMAGE', 'AUDIO', 'VIDEO');

-- CreateEnum
CREATE TYPE "RescueDestinationType" AS ENUM ('PANTRY', 'SHELTER', 'STAFF_KITCHEN', 'COMPOST', 'OTHER');

-- CreateEnum
CREATE TYPE "RescueDispatchStatus" AS ENUM ('PLANNED', 'DISPATCHED', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "ListingDraft" (
    "id" TEXT NOT NULL,
    "diningHallId" TEXT NOT NULL,
    "createdById" TEXT,
    "foodId" TEXT,
    "title" TEXT NOT NULL,
    "originalPriceCents" INTEGER,
    "priceCents" INTEGER,
    "discountRate" INTEGER,
    "quantityTotal" INTEGER,
    "pickupWindowStart" TIMESTAMP(3),
    "pickupWindowEnd" TIMESTAMP(3),
    "status" "DraftStatus" NOT NULL DEFAULT 'DRAFT',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ListingDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ListingEvent" (
    "id" TEXT NOT NULL,
    "listingId" TEXT,
    "eventType" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ListingEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PriceChange" (
    "id" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "pricingPolicyId" TEXT,
    "oldPriceCents" INTEGER NOT NULL,
    "newPriceCents" INTEGER NOT NULL,
    "reason" TEXT,
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PriceChange_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PricingPolicy" (
    "id" TEXT NOT NULL,
    "diningHallId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "defaultDiscountRate" INTEGER NOT NULL DEFAULT 0,
    "minDiscountRate" INTEGER NOT NULL DEFAULT 0,
    "maxDiscountRate" INTEGER NOT NULL DEFAULT 100,
    "autoApply" BOOLEAN NOT NULL DEFAULT false,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validTo" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PricingPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModelVersion" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "modelFamily" TEXT NOT NULL,
    "versionLabel" TEXT NOT NULL,
    "notes" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ModelVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyProduction" (
    "id" TEXT NOT NULL,
    "diningHallId" TEXT NOT NULL,
    "producedOn" TIMESTAMP(3) NOT NULL,
    "category" "FoodCategory",
    "preparedMeals" INTEGER NOT NULL DEFAULT 0,
    "soldMeals" INTEGER NOT NULL DEFAULT 0,
    "leftoverMeals" INTEGER NOT NULL DEFAULT 0,
    "preparedKg" DOUBLE PRECISION,
    "leftoverKg" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyProduction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeatherObservation" (
    "id" TEXT NOT NULL,
    "diningHallId" TEXT NOT NULL,
    "observedAt" TIMESTAMP(3) NOT NULL,
    "temperatureC" DOUBLE PRECISION,
    "precipitationMm" DOUBLE PRECISION,
    "humidityPct" DOUBLE PRECISION,
    "condition" TEXT,
    "source" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WeatherObservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignEvent" (
    "id" TEXT NOT NULL,
    "diningHallId" TEXT,
    "name" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "expectedAttendance" INTEGER,
    "category" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CampaignEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SurplusForecast" (
    "id" TEXT NOT NULL,
    "diningHallId" TEXT NOT NULL,
    "category" "FoodCategory",
    "forecastDate" TIMESTAMP(3) NOT NULL,
    "predictedSurplusMeals" INTEGER,
    "predictedSurplusKg" DOUBLE PRECISION,
    "confidence" DOUBLE PRECISION,
    "modelVersionId" TEXT,
    "weatherObservationId" TEXT,
    "campaignEventId" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SurplusForecast_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RescueDestination" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "RescueDestinationType" NOT NULL DEFAULT 'PANTRY',
    "address" TEXT,
    "capacityKg" DOUBLE PRECISION,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RescueDestination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RescueDispatch" (
    "id" TEXT NOT NULL,
    "diningHallId" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "listingId" TEXT,
    "category" "FoodCategory",
    "dispatchedAt" TIMESTAMP(3) NOT NULL,
    "kgRedistributed" DOUBLE PRECISION,
    "status" "RescueDispatchStatus" NOT NULL DEFAULT 'PLANNED',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RescueDispatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SimulationScenario" (
    "id" TEXT NOT NULL,
    "diningHallId" TEXT,
    "name" TEXT NOT NULL,
    "scenarioDate" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "inputs" JSONB,
    "outputs" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SimulationScenario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "kind" "MediaKind" NOT NULL DEFAULT 'IMAGE',
    "url" TEXT NOT NULL,
    "filename" TEXT,
    "listingId" TEXT,
    "listingDraftId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ListingEvent_listingId_createdAt_idx" ON "ListingEvent"("listingId", "createdAt");

-- CreateIndex
CREATE INDEX "PricingPolicy_diningHallId_validFrom_idx" ON "PricingPolicy"("diningHallId", "validFrom");

-- CreateIndex
CREATE UNIQUE INDEX "ModelVersion_name_key" ON "ModelVersion"("name");

-- CreateIndex
CREATE INDEX "DailyProduction_diningHallId_producedOn_idx" ON "DailyProduction"("diningHallId", "producedOn");

-- CreateIndex
CREATE UNIQUE INDEX "DailyProduction_diningHallId_producedOn_category_key" ON "DailyProduction"("diningHallId", "producedOn", "category");

-- CreateIndex
CREATE INDEX "WeatherObservation_diningHallId_observedAt_idx" ON "WeatherObservation"("diningHallId", "observedAt");

-- CreateIndex
CREATE INDEX "SurplusForecast_diningHallId_forecastDate_idx" ON "SurplusForecast"("diningHallId", "forecastDate");

-- CreateIndex
CREATE INDEX "RescueDispatch_diningHallId_dispatchedAt_idx" ON "RescueDispatch"("diningHallId", "dispatchedAt");

-- CreateIndex
CREATE INDEX "RescueDispatch_listingId_idx" ON "RescueDispatch"("listingId");

-- AddForeignKey
ALTER TABLE "ListingDraft" ADD CONSTRAINT "ListingDraft_diningHallId_fkey" FOREIGN KEY ("diningHallId") REFERENCES "DiningHall"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingDraft" ADD CONSTRAINT "ListingDraft_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingDraft" ADD CONSTRAINT "ListingDraft_foodId_fkey" FOREIGN KEY ("foodId") REFERENCES "Food"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ListingEvent" ADD CONSTRAINT "ListingEvent_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceChange" ADD CONSTRAINT "PriceChange_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PriceChange" ADD CONSTRAINT "PriceChange_pricingPolicyId_fkey" FOREIGN KEY ("pricingPolicyId") REFERENCES "PricingPolicy"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PricingPolicy" ADD CONSTRAINT "PricingPolicy_diningHallId_fkey" FOREIGN KEY ("diningHallId") REFERENCES "DiningHall"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyProduction" ADD CONSTRAINT "DailyProduction_diningHallId_fkey" FOREIGN KEY ("diningHallId") REFERENCES "DiningHall"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeatherObservation" ADD CONSTRAINT "WeatherObservation_diningHallId_fkey" FOREIGN KEY ("diningHallId") REFERENCES "DiningHall"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignEvent" ADD CONSTRAINT "CampaignEvent_diningHallId_fkey" FOREIGN KEY ("diningHallId") REFERENCES "DiningHall"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SurplusForecast" ADD CONSTRAINT "SurplusForecast_diningHallId_fkey" FOREIGN KEY ("diningHallId") REFERENCES "DiningHall"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SurplusForecast" ADD CONSTRAINT "SurplusForecast_modelVersionId_fkey" FOREIGN KEY ("modelVersionId") REFERENCES "ModelVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SurplusForecast" ADD CONSTRAINT "SurplusForecast_weatherObservationId_fkey" FOREIGN KEY ("weatherObservationId") REFERENCES "WeatherObservation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SurplusForecast" ADD CONSTRAINT "SurplusForecast_campaignEventId_fkey" FOREIGN KEY ("campaignEventId") REFERENCES "CampaignEvent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RescueDispatch" ADD CONSTRAINT "RescueDispatch_diningHallId_fkey" FOREIGN KEY ("diningHallId") REFERENCES "DiningHall"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RescueDispatch" ADD CONSTRAINT "RescueDispatch_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "RescueDestination"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RescueDispatch" ADD CONSTRAINT "RescueDispatch_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SimulationScenario" ADD CONSTRAINT "SimulationScenario_diningHallId_fkey" FOREIGN KEY ("diningHallId") REFERENCES "DiningHall"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_listingDraftId_fkey" FOREIGN KEY ("listingDraftId") REFERENCES "ListingDraft"("id") ON DELETE SET NULL ON UPDATE CASCADE;
