import { Router } from "express";
import {
  getActivityLogs,
  getActivityLogStats,
} from "../controllers/activity-log.controller";
import { protect, authorize } from "../middlewares/api-middleware";

const router = Router();

router.use(protect);

// Admin-only: full activity log access
router.get("/", authorize("Administrator"), getActivityLogs);
router.get("/stats", authorize("Administrator"), getActivityLogStats);

export default router;
