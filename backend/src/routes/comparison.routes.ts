import { Router } from "express";
import {
  getComparableQuotations,
  getComparisonData,
  getReportsSummary,
} from "../controllers/comparison.controller";
import { protect } from "../middlewares/api-middleware";

const router = Router();

router.use(protect);

router.get("/quotations", getComparableQuotations);
router.get("/quotations/:quotationId", getComparisonData);
router.get("/reports/summary", getReportsSummary);

export default router;
