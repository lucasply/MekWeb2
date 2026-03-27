import { z } from "zod";

// ─── Reusable helpers (mirrors the ones in schemas.js) ────────────────────────

const safeString = (max = 255) =>
  z.string().trim().min(1, "Field is required").max(max).transform((v) => v.replace(/<[^>]*>/g, ""));

const safeOptionalString = (max = 255) =>
  z.string().trim().max(max).transform((v) => v.replace(/<[^>]*>/g, ""))
    .optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v));

const safeEmail = z.string().trim().toLowerCase().email("Must be a valid email").max(255);

// ─── Fleet vehicle (nested inside inquiry) ────────────────────────────────────

export const fleetVehicleSchema = z.object({
  make:         safeString(100),
  model:        safeString(100),
  year:         z.number().int().min(1900).max(new Date().getFullYear() + 2),
  licensePlate: safeOptionalString(20),
  notes:        safeOptionalString(1000),
});

// ─── Create fleet inquiry (public) ───────────────────────────────────────────

export const createFleetInquirySchema = z.object({
  companyName:    safeString(200),
  contactName:    safeString(200),
  contactEmail:   safeEmail,
  contactPhone:   safeOptionalString(30),
  fleetSize:      z.number().int().min(1, "Fleet must have at least 1 vehicle").max(100000),
  requestType:    z.enum(["REPAIR", "BULK_PARTS", "BOTH"]).default("BOTH"),
  message:        safeString(5000),
  partsRequested: safeOptionalString(5000),
  vehicles:       z.array(fleetVehicleSchema).min(1, "Add at least one vehicle").max(50),
});

// ─── Admin update fleet inquiry ───────────────────────────────────────────────

export const updateFleetInquirySchema = z.object({
  status:       z.enum(["PENDING", "IN_PROGRESS", "QUOTED", "RESOLVED", "CLOSED"]).optional(),
  adminNotes:   safeOptionalString(5000),
  quotedAmount: z.number().positive().max(99999999.99).optional().nullable(),
});

// ─── Middleware factory ───────────────────────────────────────────────────────

export function validateFleet(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return res.status(422).json({ error: "Validation failed", errors });
    }
    req.body = result.data;
    next();
  };
}
