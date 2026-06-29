import { Router } from "express";
import { getVendors, getVendorById, createVendor, updateVendor, deleteVendor, recommendVendors } from "../controllers/vendor.controller";
import { protect, authorize } from "../middlewares/api-middleware";

const router = Router();

// Protect all vendor routes
router.use(protect);

router.get("/recommend", authorize("Administrator", "Procurement Officer"), recommendVendors);
router.get("/", getVendors);
router.get("/:id", getVendorById);

// Only Admins or Procurement Officers should create/update/delete vendors
router.post("/", authorize("Administrator", "Procurement Officer"), createVendor);
router.put("/:id", authorize("Administrator", "Procurement Officer"), updateVendor);
router.delete("/:id", authorize("Administrator"), deleteVendor);

export default router;
