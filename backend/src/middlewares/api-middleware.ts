import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import Session from "../models/Session";
import User from "../models/User";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    fullName: string;
  };
}

/**
 * Protect middleware: verifies JWT from cookie and hydrates req.user
 */
export const protect = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      res.status(401).json({ success: false, message: "Not authenticated" });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: string;
      email: string;
      role: string;
    };

    // Validate session exists in DB
    const crypto = await import("crypto");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const session = await Session.findOne({ tokenHash, userId: decoded.id });

    if (!session) {
      res.status(401).json({ success: false, message: "Session expired or revoked" });
      return;
    }

    // Touch last active
    session.lastActive = new Date();
    await session.save();

    const user = await User.findById(decoded.id).select("-password");
    if (!user || !user.isActive) {
      res.status(401).json({ success: false, message: "Account is deactivated" });
      return;
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };

    next();
  } catch (err: any) {
    res.status(401).json({ success: false, message: "Invalid token" });
  }
};

/**
 * Authorize middleware: restricts access to specific roles
 */
export const authorize = (...roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: "Forbidden: insufficient permissions" });
      return;
    }
    next();
  };
};

/**
 * Utility: Send a success response
 */
export function apiSuccess(res: Response, data: any, message = "Success", statusCode = 200) {
  return res.status(statusCode).json({ success: true, message, data });
}

/**
 * Utility: Send an error response
 */
export function apiError(res: Response, message = "Something went wrong", statusCode = 500) {
  return res.status(statusCode).json({ success: false, message });
}
