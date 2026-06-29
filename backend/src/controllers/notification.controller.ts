import { Response } from "express";
import { Notification } from "../models/Notification";
import { AuthenticatedRequest } from "../middlewares/api-middleware";

// ─── Get My Notifications ───────────────────────────────────────────────
export const getMyNotifications = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { page = "1", limit = "20", unreadOnly } = req.query;
    const pg = parseInt(page as string, 10);
    const lim = parseInt(limit as string, 10);
    const skip = (pg - 1) * lim;

    const filter: Record<string, any> = { userId: req.user!.id };
    if (unreadOnly === "true") filter.isRead = false;

    const [items, total, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(lim),
      Notification.countDocuments(filter),
      Notification.countDocuments({ userId: req.user!.id, isRead: false }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        items,
        unreadCount,
        pagination: { total, page: pg, limit: lim, totalPages: Math.ceil(total / lim) },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch notifications", error: error.message });
  }
};

// ─── Mark Single Notification as Read ───────────────────────────────────
export const markAsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { $set: { isRead: true } }
    );
    res.status(200).json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to update notification", error: error.message });
  }
};

// ─── Mark All Notifications as Read ─────────────────────────────────────
export const markAllAsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await Notification.updateMany(
      { userId: req.user!.id, isRead: false },
      { $set: { isRead: true } }
    );
    res.status(200).json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to mark all as read", error: error.message });
  }
};

// ─── Notification Engine: Create Notification ───────────────────────────
// This is an internal utility, not an API route
export async function createNotification(params: {
  userId: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  entity?: string;
  entityId?: string;
}) {
  try {
    await Notification.create(params);
  } catch (e) {
    console.error("[NotificationEngine] Failed to create notification:", e);
  }
}
