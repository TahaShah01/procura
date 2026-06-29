// MUST be first — loads .env before any other module reads process.env
import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/mongodb";
import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import vendorRoutes from "./routes/vendor.routes";
import quotationRoutes from "./routes/quotation.routes";
import comparisonRoutes from "./routes/comparison.routes";
import userRoutes from "./routes/user.routes";
import activityLogRoutes from "./routes/activity-log.routes";
import notificationRoutes from "./routes/notification.routes";
import { seedSuperAdmin } from "./utils/seed";

// Connect to database
connectDB().then(() => {
  // Seed initial data once DB is connected
  seedSuperAdmin();
});

const app = express();

// Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/quotations", quotationRoutes);
app.use("/api/comparison", comparisonRoutes);
app.use("/api/users", userRoutes);
app.use("/api/activity-logs", activityLogRoutes);
app.use("/api/notifications", notificationRoutes);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "up", timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Backend running → http://localhost:${PORT}`);
});
