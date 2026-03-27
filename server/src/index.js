import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";

import authRoutes    from "./routes/auth.js";
import partsRoutes   from "./routes/parts.js";
import inquiryRoutes from "./routes/inquiries.js";
import fleetRoutes   from "./routes/fleet.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use(limiter);

app.use("/api/auth",      authRoutes);
app.use("/api/parts",     partsRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/fleet",     fleetRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
