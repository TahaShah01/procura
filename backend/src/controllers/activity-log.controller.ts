import { Response } from "express";
import { ActivityLog } from "../models/ActivityLog";
import { AuthenticatedRequest } from "../middlewares/api-middleware";

// ─── Get Activity Logs (Paginated, Filterable) ──────────────────────────
export const getActivityLogs = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      page = "1",
      limit = "20",
      action,
      dateFrom,
      dateTo,
      search,
    } = req.query;

    const filter: Record<string, any> = {};

    if (action && action !== "All") {
      filter.action = { $regex: action, $options: "i" };
    }

    if (dateFrom || dateTo) {
      filter.timestamp = {};
      if (dateFrom) filter.timestamp.$gte = new Date(dateFrom as string);
      if (dateTo) {
        const endDate = new Date(dateTo as string);
        endDate.setHours(23, 59, 59, 999);
        filter.timestamp.$lte = endDate;
      }
    }

    if (search) {
      filter.$or = [
        { action: { $regex: search, $options: "i" } },
        { details: { $regex: search, $options: "i" } },
        { entity: { $regex: search, $options: "i" } },
      ];
    }

    const pg = parseInt(page as string, 10);
    const lim = parseInt(limit as string, 10);
    const skip = (pg - 1) * lim;

    const [items, total] = await Promise.all([
      ActivityLog.find(filter)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(lim)
        .populate("userId", "fullName email role"),
      ActivityLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        items,
        pagination: {
          total,
          page: pg,
          limit: lim,
          totalPages: Math.ceil(total / lim),
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch activity logs", error: error.message });
  }
};

// ─── Activity Log Stats (for dashboard widget) ─────────────────────────
export const getActivityLogStats = async (_req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalLogs, todayLogs] = await Promise.all([
      ActivityLog.countDocuments(),
      ActivityLog.countDocuments({ timestamp: { $gte: today } }),
    ]);

    // Top action types
    const topActions = await ActivityLog.aggregate([
      { $group: { _id: "$action", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      success: true,
      data: { totalLogs, todayLogs, topActions },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch log stats", error: error.message });
  }
};
