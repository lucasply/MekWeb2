// src/db.js
// Exports a single shared Prisma client instance.
// Prisma uses parameterized queries for ALL operations —
// user input is never interpolated into raw SQL.

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "warn", "error"]
      : ["warn", "error"],
});

export default prisma;
