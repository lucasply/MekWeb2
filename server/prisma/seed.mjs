// prisma/seed.js
// Run with: npx prisma db seed
// Configured in package.json under "prisma": { "seed": "node prisma/seed.js" }

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ── Admin user ──────────────────────────────────────────────────────────────
  // Change these credentials before deploying to production!
  const adminPassword = await bcrypt.hash("Admin1234!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      passwordHash: adminPassword,
      firstName: "Shop",
      lastName: "Admin",
      role: "ADMIN",
    },
  });
  console.log(`Admin user ready: ${admin.email}`);

  // ── Sample parts ────────────────────────────────────────────────────────────
  const parts = [
    {
      name: "Front Brake Pad Set",
      description: "OEM-spec ceramic front brake pads. Fits all trim levels.",
      sku: "TOY-CAM-2018-BRK-F",
      carMake: "Toyota",
      carModel: "Camry",
      yearFrom: 2018,
      yearTo: 2023,
      price: 49.99,
      stock: 14,
    },
    {
      name: "Oil Filter",
      description: "High-flow oil filter for 2.5L and 3.5L engines.",
      sku: "TOY-CAM-2015-OIL",
      carMake: "Toyota",
      carModel: "Camry",
      yearFrom: 2015,
      yearTo: null,
      price: 12.99,
      stock: 42,
    },
    {
      name: "Alternator",
      description: "Remanufactured OEM alternator, 12-month warranty included.",
      sku: "HON-CIV-2016-ALT",
      carMake: "Honda",
      carModel: "Civic",
      yearFrom: 2016,
      yearTo: 2021,
      price: 189.99,
      stock: 3,
    },
  ];

  for (const part of parts) {
    await prisma.part.upsert({
      where: { sku: part.sku },
      update: {},
      create: part,
    });
  }
  console.log(`${parts.length} sample parts ready.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
