// src/validators/schemas.js
// All user input is validated and sanitized here before reaching
// the database layer. Prisma handles parameterized queries,
// and Zod ensures the shape and content of data is safe.

import { z } from "zod";

// ─── Reusable field rules ─────────────────────────────────────────────────────

const safeString = (max = 255) =>
  z
    .string()
    .trim()
    .min(1, "Field is required")
    .max(max, `Must be ${max} characters or fewer`)
    // Strip any HTML/script tags to prevent stored XSS
    .transform((val) => val.replace(/<[^>]*>/g, ""));

const safeEmail = z
  .string()
  .trim()
  .toLowerCase()
  .email("Must be a valid email address")
  .max(255);

const safeOptionalString = (max = 255) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((val) => val.replace(/<[^>]*>/g, ""))
    .optional()
    .or(z.literal(""))
    .transform((val) => (val === "" ? undefined : val));

// ─── Auth schemas ─────────────────────────────────────────────────────────────

export const registerSchema = z.object({
  email: safeEmail,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password too long") // bcrypt max is 72 bytes
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain uppercase, lowercase, and a number"
    ),
  firstName: safeString(100),
  lastName: safeString(100),
});

export const loginSchema = z.object({
  email: safeEmail,
  password: z.string().min(1).max(72),
});

// ─── Parts schemas (admin only) ───────────────────────────────────────────────

export const createPartSchema = z.object({
  name: safeString(200),
  description: safeOptionalString(2000),
  sku: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[A-Za-z0-9\-_]+$/, "SKU may only contain letters, numbers, hyphens, and underscores"),
  carMake: safeString(100),
  carModel: safeString(100),
  yearFrom: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 2),
  yearTo: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear() + 2)
    .optional()
    .nullable(),
  price: z
    .number()
    .positive("Price must be positive")
    .multipleOf(0.01, "Price may have at most 2 decimal places")
    .max(999999.99),
  stock: z.number().int().min(0).max(999999),
  imageUrl: z
    .string()
    .url("Must be a valid URL")
    .max(500)
    .optional()
    .nullable(),
});

export const updatePartSchema = createPartSchema.partial();

// ─── Inquiry schema (customers) ───────────────────────────────────────────────

export const createInquirySchema = z.object({
  customerName: safeString(200),
  customerEmail: safeEmail,
  subject: safeString(300),
  // Allow longer messages but still cap to prevent abuse
  message: safeString(5000),
  type: z.enum(["REPAIR", "PART_REQUEST", "GENERAL"]).default("GENERAL"),
  // Customer may optionally reference a part by its ID (UUID format only)
  partId: z
    .string()
    .uuid("Invalid part reference")
    .optional()
    .nullable(),
});

// Admin updating an inquiry status/notes
export const updateInquirySchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
  adminNotes: safeOptionalString(5000),
});

// ─── Validation middleware factory ────────────────────────────────────────────

/**
 * Returns an Express middleware that validates req.body against a Zod schema.
 * On failure it responds with 422 and a structured errors array.
 * On success the parsed (and sanitized) data replaces req.body.
 */
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      }));
      return res.status(422).json({ error: "Validation failed", errors });
    }
    req.body = result.data; // replace with sanitized data
    next();
  };
}
