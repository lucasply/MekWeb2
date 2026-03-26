import { Router } from "express";
import nodemailer from "nodemailer";
import prisma from "../../db.js";
import { createInquirySchema, updateInquirySchema, validate } from "../../schemas.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = Router();

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

// POST /api/inquiries — public, customers submit inquiries
router.post("/", validate(createInquirySchema), async (req, res, next) => {
  try {
    const { customerName, customerEmail, subject, message, type, partId } = req.body;

    // Optionally link to logged-in user
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const jwt = await import("jsonwebtoken");
        const payload = jwt.default.verify(authHeader.slice(7), process.env.JWT_SECRET);
        userId = payload.id;
      } catch {}
    }

    const inquiry = await prisma.inquiry.create({
      data: { customerName, customerEmail, subject, message, type, partId, userId },
    });

    // Email notification to admin
    if (process.env.SMTP_USER && process.env.ADMIN_EMAIL) {
      try {
        const transporter = getTransporter();
        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: process.env.ADMIN_EMAIL,
          subject: `New ${type} inquiry: ${subject}`,
          text: `From: ${customerName} <${customerEmail}>\n\nType: ${type}\n\n${message}`,
          html: `<p><strong>From:</strong> ${customerName} &lt;${customerEmail}&gt;</p>
                 <p><strong>Type:</strong> ${type}</p>
                 <p><strong>Message:</strong></p>
                 <p>${message.replace(/\n/g, "<br>")}</p>`,
        });
      } catch (emailErr) {
        console.error("Email notification failed:", emailErr.message);
      }
    }

    res.status(201).json({ message: "Inquiry submitted successfully", id: inquiry.id });
  } catch (err) {
    next(err);
  }
});

// GET /api/inquiries — admin only
router.get("/", requireAdmin, async (req, res, next) => {
  try {
    const { status, type, page = "1", limit = "20" } = req.query;
    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [inquiries, total] = await Promise.all([
      prisma.inquiry.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { email: true, firstName: true, lastName: true } } },
      }),
      prisma.inquiry.count({ where }),
    ]);

    res.json({ inquiries, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    next(err);
  }
});

// GET /api/inquiries/:id — admin only
router.get("/:id", requireAdmin, async (req, res, next) => {
  try {
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: req.params.id },
      include: { user: { select: { email: true, firstName: true, lastName: true } } },
    });
    if (!inquiry) return res.status(404).json({ error: "Inquiry not found" });
    res.json(inquiry);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/inquiries/:id — admin only (update status / notes)
router.patch("/:id", requireAdmin, validate(updateInquirySchema), async (req, res, next) => {
  try {
    const inquiry = await prisma.inquiry.findUnique({ where: { id: req.params.id } });
    if (!inquiry) return res.status(404).json({ error: "Inquiry not found" });

    const updated = await prisma.inquiry.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;