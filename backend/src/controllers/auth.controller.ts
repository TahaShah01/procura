import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User";
import Session from "../models/Session";
import { ActivityLog } from "../models/ActivityLog";
import { AuthenticatedRequest } from "../middlewares/api-middleware";

const JWT_SECRET = process.env.JWT_SECRET || "procura_secret_key_2024";
const SESSION_TTL_DAYS = 7;
const SESSION_TTL_SHORT_HOURS = 12;

function generateToken(payload: object, expiresIn: string) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as jwt.SignOptions);
}

// ─── Login ──────────────────────────────────────────────────────────────
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: "Email and password are required" });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ success: false, message: "Invalid email or password" });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: "Account is deactivated. Contact your administrator." });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: "Invalid email or password" });
      return;
    }

    // Generate JWT
    const expiresIn = rememberMe ? `${SESSION_TTL_DAYS}d` : `${SESSION_TTL_SHORT_HOURS}h`;
    const token = generateToken({ id: user._id, email: user.email, role: user.role }, expiresIn);

    // Create session in DB
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date();
    if (rememberMe) {
      expiresAt.setDate(expiresAt.getDate() + SESSION_TTL_DAYS);
    } else {
      expiresAt.setHours(expiresAt.getHours() + SESSION_TTL_SHORT_HOURS);
    }

    await Session.create({
      userId: user._id,
      tokenHash,
      device: req.headers["user-agent"] || "Unknown",
      ipAddress: req.ip || "0.0.0.0",
      expiresAt,
    });

    // Update lastLogin
    user.lastLogin = new Date();
    await user.save();

    // Log activity
    await ActivityLog.create({
      userId: user._id,
      action: "User Logged In",
      entity: "User",
      entityId: user._id.toString(),
      details: user.email,
      ipAddress: req.ip,
    });

    // Set cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: rememberMe ? SESSION_TTL_DAYS * 24 * 60 * 60 * 1000 : SESSION_TTL_SHORT_HOURS * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          _id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          phone: user.phone,
          isActive: user.isActive,
          lastLogin: user.lastLogin,
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// ─── Get Current User ───────────────────────────────────────────────────
export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!.id).select("-password");
    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }
    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

// ─── Logout (Current Session) ───────────────────────────────────────────
export const logout = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const token = req.cookies?.token;
    if (token) {
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
      await Session.deleteOne({ tokenHash });
    }
    res.clearCookie("token");
    res.status(200).json({ success: true, message: "Logged out" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Logout failed", error: error.message });
  }
};

// ─── Logout All Devices ─────────────────────────────────────────────────
export const logoutAll = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await Session.deleteMany({ userId: req.user!.id });
    res.clearCookie("token");
    res.status(200).json({ success: true, message: "All sessions revoked" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Logout all failed", error: error.message });
  }
};

// ─── Get Active Sessions ────────────────────────────────────────────────
export const getSessions = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const sessions = await Session.find({ userId: req.user!.id }).sort({ lastActive: -1 });
    const currentTokenHash = req.cookies?.token
      ? crypto.createHash("sha256").update(req.cookies.token).digest("hex")
      : null;

    const mapped = sessions.map((s) => ({
      _id: s._id,
      device: s.device,
      ipAddress: s.ipAddress,
      lastActive: s.lastActive,
      isCurrent: s.tokenHash === currentTokenHash,
    }));

    res.status(200).json({ success: true, data: mapped });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch sessions", error: error.message });
  }
};

// ─── Update Profile ─────────────────────────────────────────────────────
export const updateProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { fullName, phone } = req.body;
    const user = await User.findById(req.user!.id);
    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    if (fullName) user.fullName = fullName;
    if (phone !== undefined) user.phone = phone;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated",
      data: { fullName: user.fullName, phone: user.phone },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to update profile", error: error.message });
  }
};

// ─── Change Password ────────────────────────────────────────────────────
export const changePassword = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user!.id);
    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      res.status(400).json({ success: false, message: "Current password is incorrect" });
      return;
    }

    user.password = newPassword;
    await user.save();

    await ActivityLog.create({
      userId: user._id,
      action: "Password Changed",
      entity: "User",
      entityId: user._id.toString(),
      details: user.email,
    });

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to change password", error: error.message });
  }
};
