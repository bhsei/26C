-- Predictive surplus engine (REQ-FUNC-021), daily production log (REQ-FUNC-027),
-- and the campus administrator role (REQ-FUNC-028). Additive only: new enum, enum
-- value, columns with defaults, and indexes. The DailyProduction unique key gains
-- the meal service. ADMIN is not used by this migration (PostgreSQL forbids using a
-- new enum value in the transaction that adds it).

-- CreateEnum
CREATE TYPE "MealService" AS ENUM ('LUNCH', 'DINNER');

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'ADMIN';

-- DropIndex
DROP INDEX "DailyProduction_diningHallId_producedOn_category_key";

-- AlterTable
ALTER TABLE "DailyProduction" ADD COLUMN     "recordedById" TEXT,
ADD COLUMN     "service" "MealService" NOT NULL DEFAULT 'DINNER',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "DiningHall" ADD COLUMN     "surplusForecastEnabled" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "SurplusForecast" ADD COLUMN     "inputs" JSONB,
ADD COLUMN     "lowerSurplusMeals" INTEGER,
ADD COLUMN     "recommendedPrepReduction" INTEGER,
ADD COLUMN     "service" "MealService" NOT NULL DEFAULT 'DINNER',
ADD COLUMN     "upperSurplusMeals" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "DailyProduction_diningHallId_producedOn_category_service_key" ON "DailyProduction"("diningHallId", "producedOn", "category", "service");

-- CreateIndex
CREATE UNIQUE INDEX "SurplusForecast_diningHallId_forecastDate_category_service__key" ON "SurplusForecast"("diningHallId", "forecastDate", "category", "service", "modelVersionId");

-- AddForeignKey
ALTER TABLE "DailyProduction" ADD CONSTRAINT "DailyProduction_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

