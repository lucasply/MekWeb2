import { Router } from "express";
import nodemailer from "nodemailer";
import prisma from "../../db.js";
import { createFleetInquirySchema, updateFleetInquirySchema, validateFleet } from "../validators/fleetSchemas.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

// ─── Public ──────────────────────────────────────────────────────────────────

// POST /api/fleet — submit a fleet inquiry (public)
router.post("/", validateFleet(createFleetInquirySchema), async (req, res, next) => {
  try {
    const { vehicles, ...rest } = req.body;

    const inquiry = await prisma.fleetInquiry.create({
      data: {
        ...rest,
        vehicles: { create: vehicles },
      },
      include: { vehicles: true },
    });

    // Notify admin
    if (process.env.SMTP_USER && process.env.ADMIN_EMAIL) {
      try {
        const transporter = getTransporter();
        const vehicleList = vehicles
          .map((v, i) => `  ${i + 1}. ${v.year} ${v.make} ${v.model}${v.licensePlate ? ` (${v.licensePlate})` : ""}${v.notes ? ` — ${v.notes}` : ""}`)
          .join("\n");

        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to:   process.env.ADMIN_EMAIL,
          subject: `[FLEET] New ${rest.requestType} request from ${rest.companyName}`,
          text: [
            `Company: ${rest.companyName}`,
            `Contact: ${rest.contactName} <${rest.contactEmail}>${rest.contactPhone ? ` | ${rest.contactPhone}` : ""}`,
            `Fleet Size: ${rest.fleetSize} vehicles`,
            `Request Type: ${rest.requestType}`,
            ``,
            `Vehicles Submitted:`,
            vehicleList,
            ``,
            `Message:`,
            rest.message,
            rest.partsRequested ? `\nParts Requested:\n${rest.partsRequested}` : "",
          ].join("\n"),
        });
      } catch (emailErr) {
        console.error("Fleet email notification failed:", emailErr.message);
      }
    }

    res.status(201).json({ message: "Fleet inquiry submitted successfully", id: inquiry.id });
  } catch (err) {
    next(err);
  }
});

// ─── Admin ───────────────────────────────────────────────────────────────────

// GET /api/fleet — list all fleet inquiries (admin)
router.get("/", requireAdmin, async (req, res, next) => {
  try {
    const { status, requestType, page = "1", limit = "20" } = req.query;
    const where = {};
    if (status)      where.status      = status;
    if (requestType) where.requestType = requestType;

    const pageNum   = Math.max(1, parseInt(page));
    const limitNum  = Math.min(100, Math.max(1, parseInt(limit)));
    const skip      = (pageNum - 1) * limitNum;

    const [inquiries, total] = await Promise.all([
      prisma.fleetInquiry.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        include: { vehicles: true },
      }),
      prisma.fleetInquiry.count({ where }),
    ]);

    res.json({ inquiries, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    next(err);
  }
});

// GET /api/fleet/:id — single fleet inquiry (admin)
router.get("/:id", requireAdmin, async (req, res, next) => {
  try {
    const inquiry = await prisma.fleetInquiry.findUnique({
      where:   { id: req.params.id },
      include: { vehicles: true },
    });
    if (!inquiry) return res.status(404).json({ error: "Fleet inquiry not found" });
    res.json(inquiry);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/fleet/:id — update status / notes / quote (admin)
router.patch("/:id", requireAdmin, validateFleet(updateFleetInquirySchema), async (req, res, next) => {
  try {
    const inquiry = await prisma.fleetInquiry.findUnique({ where: { id: req.params.id } });
    if (!inquiry) return res.status(404).json({ error: "Fleet inquiry not found" });

    const updated = await prisma.fleetInquiry.update({
      where:   { id: req.params.id },
      data:    req.body,
      include: { vehicles: true },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
