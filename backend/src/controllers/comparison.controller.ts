import { Request, Response } from "express";
import { QuotationRequest, QuotationResponse } from "../models/Quotation";
import Vendor from "../models/Vendor";

// ─── Get quotation requests that have at least 1 response (for comparison) ─
export const getComparableQuotations = async (_req: Request, res: Response): Promise<void> => {
  try {
    // Get all quotations with responses
    const quotationsWithResponses = await QuotationResponse.distinct("requestId");

    const quotations = await QuotationRequest.find({
      _id: { $in: quotationsWithResponses },
    })
      .select("quotationId title status deadline estimatedBudget category")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: quotations });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch comparable quotations", error: error.message });
  }
};

// ─── Get all responses for a given quotation (for side-by-side comparison) ─
export const getComparisonData = async (req: Request, res: Response): Promise<void> => {
  try {
    const { quotationId } = req.params;

    const quotation = await QuotationRequest.findById(quotationId)
      .populate("createdBy", "fullName email")
      .populate("assignedVendors", "companyName vendorName email status");

    if (!quotation) {
      res.status(404).json({ success: false, message: "Quotation not found" });
      return;
    }

    const responses = await QuotationResponse.find({ requestId: quotationId })
      .populate("vendorId", "companyName vendorName email status")
      .sort({ proposedAmount: 1 }); // Default: lowest price first

    // Compute best value metrics (Algorithmic Comparison Engine)
    const amounts = responses.map((r) => r.proposedAmount);
    const lowestAmount = amounts.length > 0 ? Math.min(...amounts) : null;

    const parseDays = (str: string) => {
      const match = str?.match(/(\d+)/);
      return match ? parseInt(match[1], 10) : 9999;
    };
    const durations = responses.map((r) => parseDays(r.deliveryDuration));
    const fastestDays = durations.length > 0 ? Math.min(...durations) : null;

    // Weights: Price = 60%, Delivery = 40%
    const PRICE_WEIGHT = 60;
    const DELIVERY_WEIGHT = 40;

    let maxScore = -1;
    const scoredResponses = responses.map((r) => {
      const days = parseDays(r.deliveryDuration);
      
      const priceScore = lowestAmount && r.proposedAmount > 0 
        ? (lowestAmount / r.proposedAmount) * PRICE_WEIGHT 
        : 0;
        
      const deliveryScore = fastestDays && days > 0 && days !== 9999
        ? (fastestDays / days) * DELIVERY_WEIGHT
        : 0;
        
      const totalScore = priceScore + deliveryScore;
      if (totalScore > maxScore) maxScore = totalScore;

      return {
        ...r.toObject(),
        isBestPrice: r.proposedAmount === lowestAmount,
        isFastest: days === fastestDays,
        score: totalScore
      };
    });

    const enriched = scoredResponses.map((r) => ({
      ...r,
      isBestValue: r.score === maxScore && maxScore > 0,
    }));

    res.status(200).json({
      success: true,
      data: {
        quotation,
        responses: enriched,
        metrics: { lowestAmount, fastestDays },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch comparison data", error: error.message });
  }
};

// ─── Reports summary ─────────────────────────────────────────────────────────
export const getReportsSummary = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalVendors,
      activeVendors,
      totalQuotations,
      closedQuotations,
      publishedQuotations,
      cancelledQuotations,
    ] = await Promise.all([
      (await import("../models/Vendor")).default.countDocuments({ isDeleted: false }),
      (await import("../models/Vendor")).default.countDocuments({ isDeleted: false, status: "Active" }),
      QuotationRequest.countDocuments(),
      QuotationRequest.countDocuments({ status: "Closed" }),
      QuotationRequest.countDocuments({ status: "Published" }),
      QuotationRequest.countDocuments({ status: "Cancelled" }),
    ]);

    // Monthly quotation counts (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyData = await QuotationRequest.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthly = monthlyData.map((m) => ({
      month: monthNames[m._id.month - 1],
      count: m.count,
    }));

    // Status breakdown
    const statusBreakdown = [
      { status: "Closed", count: closedQuotations },
      { status: "Published", count: publishedQuotations },
      { status: "Cancelled", count: cancelledQuotations },
    ];

    res.status(200).json({
      success: true,
      data: {
        vendors: { total: totalVendors, active: activeVendors },
        quotations: {
          total: totalQuotations,
          closed: closedQuotations,
          published: publishedQuotations,
          cancelled: cancelledQuotations,
        },
        monthly,
        statusBreakdown,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to generate report", error: error.message });
  }
};
