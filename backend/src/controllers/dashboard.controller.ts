import { Response } from "express";
import Vendor from "../models/Vendor";
import { QuotationRequest, QuotationResponse } from "../models/Quotation";
import { ActivityLog } from "../models/ActivityLog";
import { AuthenticatedRequest } from "../middlewares/api-middleware";

export const getDashboardSummary = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const role = req.user?.role;

    // ──── Vendor-Specific Dashboard ────────────────────────────────
    if (role === "Vendor") {
      const vendor = await Vendor.findOne({ email: req.user!.email, isDeleted: false });
      if (!vendor) {
        res.status(200).json({ success: true, data: { stats: {}, recentActivities: [], chartData: [], topVendors: [] } });
        return;
      }

      const assignedRFQs = await QuotationRequest.find({ assignedVendors: vendor._id });
      const myResponses = await QuotationResponse.find({ vendorId: vendor._id });

      const totalAssigned = assignedRFQs.length;
      const pendingRFQs = assignedRFQs.filter(q => q.status === "Published").length;
      const submittedBids = myResponses.filter(r => r.status === "Submitted").length;
      const approvedBids = myResponses.filter(r => r.status === "Approved").length;

      // Chart: Monthly assigned RFQs
      const currentYear = new Date().getFullYear();
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const chartData = months.map((month, index) => {
        const monthRFQs = assignedRFQs.filter(q => {
          const d = new Date(q.createdAt);
          return d.getFullYear() === currentYear && d.getMonth() === index;
        });
        const monthResponses = myResponses.filter(r => {
          const d = new Date(r.createdAt);
          return d.getFullYear() === currentYear && d.getMonth() === index;
        });
        return {
          month,
          requested: monthRFQs.length,
          submitted: monthResponses.length,
          approved: monthResponses.filter(r => r.status === "Approved").length,
        };
      });

      // Recent activity related to this vendor
      const recentActivities = await ActivityLog.find({
        $or: [
          { userId: req.user!.id },
          { details: { $regex: vendor.companyName, $options: "i" } },
        ],
      })
        .sort({ timestamp: -1 })
        .limit(5)
        .populate("userId", "fullName");

      res.status(200).json({
        success: true,
        data: {
          stats: {
            totalVendors: totalAssigned,       // Reusing label slot: "Assigned RFQs"
            activeQuotations: submittedBids,    // "Submitted Bids"
            pendingQuotations: pendingRFQs,     // "Pending RFQs"
            approvedQuotations: approvedBids,   // "Approved Bids"
          },
          recentActivities,
          topVendors: [],
          chartData: chartData.slice(0, 6),
          vendorView: true, // Marker for frontend to use vendor labels
        },
      });
      return;
    }

    // ──── Admin / Officer Dashboard ────────────────────────────────
    const totalVendors = await Vendor.countDocuments({ isDeleted: false });

    const allQuotations = await QuotationRequest.find().select("status createdAt assignedVendors");
    const activeQuotations = allQuotations.filter(q => q.status === "Published").length;
    const pendingQuotations = allQuotations.filter(q => q.status === "Draft").length;
    const approvedQuotations = allQuotations.filter(q => q.status === "Closed").length;

    // Recent Activities (last 5)
    const recentActivities = await ActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(5)
      .populate("userId", "fullName")
      .select("-__v");

    // Top Vendors by approved response count
    const vendorResponseCounts = await QuotationResponse.aggregate([
      { $match: { status: "Approved" } },
      { $group: { _id: "$vendorId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const vendorIds = vendorResponseCounts.map(v => v._id);
    const vendorDocs = await Vendor.find({ _id: { $in: vendorIds } }).select("companyName");
    const vendorMap = Object.fromEntries(vendorDocs.map(v => [v._id.toString(), v.companyName]));

    const topVendors = vendorResponseCounts.map((v, i) => ({
      name: vendorMap[v._id.toString()] || "Unknown",
      count: v.count,
      pct: vendorResponseCounts[0]?.count > 0 
        ? Math.round((v.count / vendorResponseCounts[0].count) * 100) 
        : 0,
    }));

    // Chart Data: Real monthly quotation counts
    const currentYear = new Date().getFullYear();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const allResponses = await QuotationResponse.find().select("status createdAt");

    const chartData = months.map((month, index) => {
      const monthQuotations = allQuotations.filter(q => {
        const d = new Date(q.createdAt);
        return d.getFullYear() === currentYear && d.getMonth() === index;
      });
      const monthResponses = allResponses.filter(r => {
        const d = new Date(r.createdAt);
        return d.getFullYear() === currentYear && d.getMonth() === index;
      });
      return {
        month,
        requested: monthQuotations.length,
        submitted: monthResponses.length,
        approved: monthQuotations.filter(q => q.status === "Closed").length,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalVendors,
          activeQuotations,
          pendingQuotations,
          approvedQuotations,
        },
        recentActivities,
        topVendors,
        chartData: chartData.slice(0, 6),
        vendorView: false,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard summary",
      error: error.message,
    });
  }
};
