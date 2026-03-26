import { Router } from "express";
import prisma from "../../db.js";
import { createPartSchema, updatePartSchema, validate } from "../../schemas.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

// GET /api/parts — public, with search & filter
router.get("/", async (req, res, next) => {
  try {
    const { search, make, model, year, page = "1", limit = "20" } = req.query;

    const where = { isActive: true };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    if (make) where.carMake = { equals: make, mode: "insensitive" };
    if (model) where.carModel = { equals: model, mode: "insensitive" };
    if (year) {
      const y = parseInt(year);
      where.yearFrom = { lte: y };
      where.OR = [...(where.OR || [])];
      where.AND = [
        { yearFrom: { lte: y } },
        { OR: [{ yearTo: null }, { yearTo: { gte: y } }] },
      ];
      delete where.yearFrom;
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [parts, total] = await Promise.all([
      prisma.part.findMany({ where, skip, take: limitNum, orderBy: { createdAt: "desc" } }),
      prisma.part.count({ where }),
    ]);

    res.json({ parts, total, page: pageNum, pages: Math.ceil(total / limitNum) });
  } catch (err) {
    next(err);
  }
});

// GET /api/parts/makes — distinct makes for filter dropdown
router.get("/makes", async (_req, res, next) => {
  try {
    const makes = await prisma.part.findMany({
      where: { isActive: true },
      select: { carMake: true },
      distinct: ["carMake"],
      orderBy: { carMake: "asc" },
    });
    res.json(makes.map((m) => m.carMake));
  } catch (err) {
    next(err);
  }
});

// GET /api/parts/:id — public
router.get("/:id", async (req, res, next) => {
  try {
    const part = await prisma.part.findFirst({
      where: { id: req.params.id, isActive: true },
    });
    if (!part) return res.status(404).json({ error: "Part not found" });
    res.json(part);
  } catch (err) {
    next(err);
  }
});

// POST /api/parts — admin only
router.post("/", requireAdmin, validate(createPartSchema), async (req, res, next) => {
  try {
    const existing = await prisma.part.findUnique({ where: { sku: req.body.sku } });
    if (existing) return res.status(409).json({ error: "SKU already exists" });

    const part = await prisma.part.create({ data: req.body });
    res.status(201).json(part);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/parts/:id — admin only
router.patch("/:id", requireAdmin, validate(updatePartSchema), async (req, res, next) => {
  try {
    const part = await prisma.part.findUnique({ where: { id: req.params.id } });
    if (!part) return res.status(404).json({ error: "Part not found" });

    const updated = await prisma.part.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/parts/:id — admin only (soft delete)
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await prisma.part.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    res.json({ message: "Part removed from catalog" });
  } catch (err) {
    next(err);
  }
});

export default router;