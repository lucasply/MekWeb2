-- CreateEnum
CREATE TYPE "FleetRequestType" AS ENUM ('REPAIR', 'BULK_PARTS', 'BOTH');

-- CreateEnum
CREATE TYPE "FleetStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'QUOTED', 'RESOLVED', 'CLOSED');

-- CreateTable
CREATE TABLE "fleet_inquiries" (
    "id" TEXT NOT NULL,
    "company_name" TEXT NOT NULL,
    "contact_name" TEXT NOT NULL,
    "contact_email" TEXT NOT NULL,
    "contact_phone" TEXT,
    "fleet_size" INTEGER NOT NULL,
    "request_type" "FleetRequestType" NOT NULL DEFAULT 'BOTH',
    "message" TEXT NOT NULL,
    "parts_requested" TEXT,
    "status" "FleetStatus" NOT NULL DEFAULT 'PENDING',
    "admin_notes" TEXT,
    "quoted_amount" DECIMAL(12,2),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fleet_inquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fleet_vehicles" (
    "id" TEXT NOT NULL,
    "fleet_inquiry_id" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "license_plate" TEXT,
    "notes" TEXT,

    CONSTRAINT "fleet_vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "fleet_inquiries_status_idx" ON "fleet_inquiries"("status");

-- CreateIndex
CREATE INDEX "fleet_inquiries_contact_email_idx" ON "fleet_inquiries"("contact_email");

-- CreateIndex
CREATE INDEX "fleet_inquiries_request_type_idx" ON "fleet_inquiries"("request_type");

-- CreateIndex
CREATE INDEX "fleet_vehicles_fleet_inquiry_id_idx" ON "fleet_vehicles"("fleet_inquiry_id");

-- AddForeignKey
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_fleet_inquiry_id_fkey" FOREIGN KEY ("fleet_inquiry_id") REFERENCES "fleet_inquiries"("id") ON DELETE CASCADE ON UPDATE CASCADE;
