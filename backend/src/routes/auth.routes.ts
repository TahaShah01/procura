import { Router } from "express";
import {
  login,
  getMe,
  logout,
  logoutAll,
  getSessions,
  updateProfile,
  changePassword,
} from "../controllers/auth.controller";
import { protect } from "../middlewares/api-middleware";

const router = Router();

// Public
router.post("/login", login);

// Protected
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);
router.post("/logout-all", protect, logoutAll);
router.get("/sessions", protect, getSessions);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

export default router;
