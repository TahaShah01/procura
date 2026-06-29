import { Request, Response } from "express";
import { QuotationRequest, QuotationResponse } from "../models/Quotation";
import Vendor from "../models/Vendor";
import { AuthenticatedRequest } from "../middlewares/api-middleware";
import { ActivityLog } from "../models/ActivityLog";
import User from "../models/User";
import { createNotification } from "./notification.controller";

// ─── List Quotation Requests ───────────────────────────────────────────────
export const getQuotations = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { page = "1", limit = "10", status, search, sortBy = "createdAt", order = "desc" } = req.query;

    const filter: Record<string, any> = {};
    if (status && status !== "All") filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { quotationId: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    
    // RBAC: If Vendor, only show assigned RFQs
    if (req.user?.role === "Vendor") {
      const vendor = await Vendor.findOne({ email: req.user.email, isDeleted: false });
      if (!vendor) {
        res.status(200).json({ success: true, data: { items: [], pagination: { total: 0, page: 1, limit: 10, totalPages: 0 } } });
        return;
      }
      filter.assignedVendors = vendor._id;
    }

    const pg = parseInt(page as string, 10);
    const lim = parseInt(limit as string, 10);
    const skip = (pg - 1) * lim;
    const sort: Record<string, any> = { [sortBy as string]: order === "asc" ? 1 : -1 };

    const [items, total] = await Promise.all([
      QuotationRequest.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(lim)
        .populate("createdBy", "fullName email")
        .populate("assignedVendors", "companyName email"),
      QuotationRequest.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        items,
        pagination: { total, page: pg, limit: lim, totalPages: Math.ceil(total / lim) },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch quotations", error: error.message });
  }
};

// ─── Get Single Quotation ─────────────────────────────────────────────────
export const getQuotationById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const quotation = await QuotationRequest.findById(req.params.id)
      .populate("createdBy", "fullName email role")
      .populate("assignedVendors", "companyName vendorName email status");

    if (!quotation) {
      res.status(404).json({ success: false, message: "Quotation not found" });
      return;
    }

    // RBAC check for single view
    if (req.user?.role === "Vendor") {
      const vendor = await Vendor.findOne({ email: req.user.email, isDeleted: false });
      if (!vendor) {
        res.status(403).json({ success: false, message: "Forbidden" });
        return;
      }
      const isAssigned = quotation.assignedVendors.some((v: any) => v._id.toString() === vendor._id.toString());
      if (!isAssigned) {
        res.status(403).json({ success: false, message: "Forbidden: You are not assigned to this quotation." });
        return;
      }
    }

    // Fetch responses for this quotation
    const responses = await QuotationResponse.find({ requestId: req.params.id })
      .populate("vendorId", "companyName vendorName email");

    res.status(200).json({ success: true, data: { ...quotation.toObject(), responses } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch quotation", error: error.message });
  }
};

// ─── Create Quotation Request ─────────────────────────────────────────────
export const createQuotation = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, estimatedBudget, deadline, assignedVendors } = req.body;

    const quotation = await QuotationRequest.create({
      title,
      description,
      category,
      estimatedBudget,
      deadline,
      assignedVendors: assignedVendors || [],
      createdBy: req.user?.id,
      status: "Published",
    });

    await ActivityLog.create({
      userId: req.user?.id,
      action: "Created Quotation Request",
      entity: "QuotationRequest",
      entityId: quotation._id.toString(),
      details: title,
    });

    // Notification Engine: Notify assigned vendors
    if (assignedVendors && assignedVendors.length > 0) {
      const vendors = await Vendor.find({ _id: { $in: assignedVendors }, isDeleted: false });
      for (const v of vendors) {
        const vendorUser = await User.findOne({ email: v.email, isActive: true });
        if (vendorUser) {
          await createNotification({
            userId: vendorUser._id.toString(),
            type: "info",
            title: "New RFQ Assigned",
            message: `You have been assigned to quotation request: ${title}`,
            entity: "QuotationRequest",
            entityId: quotation._id.toString(),
          });
        }
      }
    }

    res.status(201).json({ success: true, data: quotation });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to create quotation", error: error.message });
  }
};

// ─── Update Quotation Status ──────────────────────────────────────────────
export const updateQuotationStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;

    const VALID_RFQ_STATUSES = ["Draft", "Published", "Cancelled"];
    if (!VALID_RFQ_STATUSES.includes(status)) {
      res.status(400).json({ success: false, message: `Invalid status. RFQ status must be one of: ${VALID_RFQ_STATUSES.join(", ")}` });
      return;
    }

    const quotation = await QuotationRequest.findById(req.params.id);
    if (!quotation) {
      res.status(404).json({ success: false, message: "Quotation not found" });
      return;
    }

    if (quotation.status === "Closed") {
      res.status(400).json({ success: false, message: "A closed RFQ cannot be modified." });
      return;
    }

    quotation.status = status;
    await quotation.save();

    // If cancelled, notify all assigned vendors
    if (status === "Cancelled") {
      const vendors = await Vendor.find({ _id: { $in: quotation.assignedVendors }, isDeleted: false });
      for (const v of vendors) {
        const vendorUser = await User.findOne({ email: v.email, isActive: true });
        if (vendorUser) {
          await createNotification({
            userId: vendorUser._id.toString(),
            type: "warning",
            title: "RFQ Cancelled",
            message: `The RFQ "${quotation.title}" has been cancelled by the Procurement Officer.`,
            entity: "QuotationRequest",
            entityId: quotation._id.toString(),
          });
        }
      }
    }

    await ActivityLog.create({
      userId: req.user?.id,
      action: `Quotation ${status}`,
      entity: "QuotationRequest",
      entityId: quotation._id.toString(),
      details: quotation.title,
    });

    res.status(200).json({ success: true, data: quotation });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to update status", error: error.message });
  }
};

// ─── Update Quotation (full edit) ─────────────────────────────────────────
export const updateQuotation = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const quotation = await QuotationRequest.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!quotation) {
      res.status(404).json({ success: false, message: "Quotation not found" });
      return;
    }

    await ActivityLog.create({
      userId: req.user?.id,
      action: "Updated Quotation Request",
      entity: "QuotationRequest",
      entityId: quotation._id.toString(),
      details: quotation.title,
    });

    res.status(200).json({ success: true, data: quotation });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to update quotation", error: error.message });
  }
};

// ─── Delete Quotation ─────────────────────────────────────────────────────
export const deleteQuotation = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const quotation = await QuotationRequest.findByIdAndDelete(req.params.id);

    if (!quotation) {
      res.status(404).json({ success: false, message: "Quotation not found" });
      return;
    }

    await ActivityLog.create({
      userId: req.user?.id,
      action: "Deleted Quotation Request",
      entity: "QuotationRequest",
      entityId: req.params.id,
      details: quotation.title,
    });

    res.status(200).json({ success: true, message: "Quotation deleted" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to delete quotation", error: error.message });
  }
};

// ─── Vendor Submits Quotation Response ────────────────────────────────────
export const submitQuotationResponse = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { proposedAmount, deliveryDuration, paymentTerms, warranty, validityPeriod, additionalNotes, attachment } = req.body;
    
    // Vendor RBAC check
    if (req.user?.role !== "Vendor") {
      res.status(403).json({ success: false, message: "Only vendors can submit quotation responses." });
      return;
    }

    if (!proposedAmount || !deliveryDuration) {
      res.status(400).json({ success: false, message: "Proposed amount and delivery duration are required." });
      return;
    }

    const vendor = await Vendor.findOne({ email: req.user.email, isDeleted: false });
    if (!vendor) {
      res.status(404).json({ success: false, message: "Vendor profile not found" });
      return;
    }

    const quotation = await QuotationRequest.findById(req.params.id);
    if (!quotation) {
      res.status(404).json({ success: false, message: "Quotation not found" });
      return;
    }

    if (quotation.status === "Cancelled" || quotation.status === "Closed") {
      res.status(400).json({ success: false, message: "This RFQ is no longer accepting bids." });
      return;
    }

    // Ensure Vendor is assigned to this Quotation
    const isAssigned = quotation.assignedVendors.some((v: any) => v._id.toString() === vendor._id.toString());
    if (!isAssigned) {
      res.status(403).json({ success: false, message: "Forbidden: You are not assigned to this quotation." });
      return;
    }

    // Prevent submission if deadline has passed
    if (quotation.deadline && new Date() > new Date(quotation.deadline)) {
      res.status(400).json({ success: false, message: "Quotation deadline has passed." });
      return;
    }

    // Create or Update Response (upsert)
    const response = await QuotationResponse.findOneAndUpdate(
      { requestId: quotation._id, vendorId: vendor._id },
      { 
        proposedAmount: Number(proposedAmount),
        deliveryDuration,
        paymentTerms,
        warranty,
        validityPeriod,
        additionalNotes,
        attachment,
        status: "Submitted",
        submittedAt: new Date()
      },
      { new: true, upsert: true, runValidators: true }
    );

    await ActivityLog.create({
      userId: req.user?.id,
      action: "Submitted Quotation Response",
      entity: "QuotationResponse",
      entityId: response._id.toString(),
      details: `Vendor ${vendor.companyName} submitted a bid of $${proposedAmount}`,
    });

    // Notify the RFQ creator (Officer) about new submission
    await createNotification({
      userId: quotation.createdBy.toString(),
      type: "info",
      title: "Vendor Bid Submitted",
      message: `${vendor.companyName} submitted a bid of $${proposedAmount} for "${quotation.title}"`,
      entity: "QuotationRequest",
      entityId: quotation._id.toString(),
    });

    res.status(201).json({ success: true, data: response });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to submit quotation response", error: error.message });
  }
};

// ─── Approve Quotation Response (Select Winner) ───────────────────────────
export const approveQuotationResponse = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { responseId } = req.body;
    
    // RBAC: Only Admin or Officer can approve
    if (req.user?.role === "Vendor") {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }

    const quotation = await QuotationRequest.findById(req.params.id);
    if (!quotation) {
      res.status(404).json({ success: false, message: "Quotation not found" });
      return;
    }

    if (quotation.status === "Closed") {
      res.status(400).json({ success: false, message: "This RFQ has already been closed." });
      return;
    }

    const response = await QuotationResponse.findById(responseId);
    if (!response || response.requestId.toString() !== quotation._id.toString()) {
      res.status(404).json({ success: false, message: "Quotation response not found for this request" });
      return;
    }

    // Approve the selected bid
    response.status = "Approved";
    await response.save();

    // Mark the RFQ as Closed (Completed)
    quotation.status = "Closed";
    await quotation.save();

    // Reject all other bids for this RFQ
    await QuotationResponse.updateMany(
      { requestId: quotation._id, _id: { $ne: response._id } },
      { $set: { status: "Rejected" } }
    );

    await ActivityLog.create({
      userId: req.user?.id,
      action: "Closed RFQ — Winner Selected",
      entity: "QuotationRequest",
      entityId: quotation._id.toString(),
      details: `Winning bid selected from Vendor ID: ${response.vendorId}`,
    });

    // Notify the winning vendor
    const winningVendor = await Vendor.findById(response.vendorId);
    if (winningVendor) {
      const vendorUser = await User.findOne({ email: winningVendor.email, isActive: true });
      if (vendorUser) {
        await createNotification({
          userId: vendorUser._id.toString(),
          type: "success",
          title: "Your Bid Was Selected!",
          message: `Congratulations! Your bid for "${quotation.title}" has been approved. The RFQ is now closed.`,
          entity: "QuotationRequest",
          entityId: quotation._id.toString(),
        });
      }
    }

    // Notify all rejected vendors
    const rejectedResponses = await QuotationResponse.find({ requestId: quotation._id, status: "Rejected" });
    for (const rejected of rejectedResponses) {
      const rejectedVendor = await Vendor.findById(rejected.vendorId);
      if (rejectedVendor) {
        const rejectedUser = await User.findOne({ email: rejectedVendor.email, isActive: true });
        if (rejectedUser) {
          await createNotification({
            userId: rejectedUser._id.toString(),
            type: "info",
            title: "RFQ Closed",
            message: `The RFQ "${quotation.title}" has been closed. Another vendor was selected for this quotation.`,
            entity: "QuotationRequest",
            entityId: quotation._id.toString(),
          });
        }
      }
    }

    res.status(200).json({ success: true, message: "Winner selected and RFQ closed successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to approve quotation", error: error.message });
  }
};
