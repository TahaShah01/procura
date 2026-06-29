import { Router } from "express";
import { getDashboardSummary } from "../controllers/dashboard.controller";
import { protect } from "../middlewares/api-middleware";

const router = Router();

// All dashboard routes should be protected
router.use(protect);

router.get("/summary", getDashboardSummary);

export default router;
