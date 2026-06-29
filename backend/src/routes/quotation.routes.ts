import { Router } from "express";
import {
  getQuotations,
  getQuotationById,
  createQuotation,
  updateQuotation,
  updateQuotationStatus,
  deleteQuotation,
  submitQuotationResponse,
  approveQuotationResponse
} from "../controllers/quotation.controller";
import { protect, authorize } from "../middlewares/api-middleware";

const router = Router();

router.use(protect);

router.get("/", getQuotations);
router.get("/:id", getQuotationById);
router.post("/", authorize("Administrator", "Procurement Officer"), createQuotation);
router.put("/:id", authorize("Administrator", "Procurement Officer"), updateQuotation);
router.patch("/:id/status", authorize("Administrator", "Procurement Officer"), updateQuotationStatus);
router.delete("/:id", authorize("Administrator"), deleteQuotation);

// Vendor route to submit bid
router.post("/:id/responses", authorize("Vendor"), submitQuotationResponse);

// Officer route to approve bid
router.post("/:id/approve", authorize("Administrator", "Procurement Officer"), approveQuotationResponse);

export default router;
