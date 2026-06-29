import { Request, Response } from "express";
import Vendor from "../models/Vendor";
import User from "../models/User";
import { AuthenticatedRequest } from "../middlewares/api-middleware";
import { ActivityLog } from "../models/ActivityLog";

// Get all vendors (excluding deleted)
export const getVendors = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const query: any = { isDeleted: false };
    
    // RBAC: Vendors can only view themselves
    if (req.user?.role === "Vendor") {
      query.email = req.user.email;
    }

    const vendors = await Vendor.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: vendors });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch vendors", error: error.message });
  }
};

// Recommend best vendors based on performance score
export const recommendVendors = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    // For prototype: deterministic mock score based on company name length
    const vendors = await Vendor.find({ isDeleted: false, status: "Active" });
    
    const scoredVendors = vendors.map(v => {
      const vObj = v.toObject();
      vObj.performanceScore = vObj.performanceScore || (80 + (vObj.companyName.length % 20));
      return vObj;
    });

    // Sort descending by score
    scoredVendors.sort((a, b) => (b.performanceScore || 0) - (a.performanceScore || 0));
    
    res.status(200).json({ success: true, data: scoredVendors.slice(0, 3) });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to recommend vendors", error: error.message });
  }
};

// Get single vendor by ID
export const getVendorById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const query: any = { _id: req.params.id, isDeleted: false };
    
    if (req.user?.role === "Vendor") {
      query.email = req.user.email;
    }

    const vendor = await Vendor.findOne(query);
    if (!vendor) {
      res.status(404).json({ success: false, message: "Vendor not found or unauthorized" });
      return;
    }

    const vObj = vendor.toObject();
    vObj.performanceScore = vObj.performanceScore || (80 + (vObj.companyName.length % 20));

    res.status(200).json({ success: true, data: vObj });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to fetch vendor", error: error.message });
  }
};

// Create new vendor
export const createVendor = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { vendorName, companyName, email, contactNumber, businessAddress, status, notes, password } = req.body;
    
    // Check if email exists
    const existing = await Vendor.findOne({ email, isDeleted: false });
    if (existing) {
      res.status(400).json({ success: false, message: "Vendor with this email already exists" });
      return;
    }

    if (!password || password.length < 6) {
      res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
      return;
    }

    const vendor = await Vendor.create({
      vendorName,
      companyName,
      email: email.toLowerCase(),
      contactNumber,
      businessAddress,
      status: status || "Active",
      notes,
      createdBy: req.user?.id,
    });

    // Auto-provision User account
    const user = await User.create({
      fullName: vendorName,
      email: email.toLowerCase(),
      password: password,
      role: "Vendor",
      phone: contactNumber,
      isActive: true,
    });

    // Log activity
    await ActivityLog.create({
      userId: req.user?.id,
      action: "Created Vendor",
      entity: "Vendor",
      entityId: vendor._id.toString(),
      details: companyName,
    });

    res.status(201).json({ success: true, data: vendor });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to create vendor", error: error.message });
  }
};

// Update vendor
export const updateVendor = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const vendor = await Vendor.findOne({ _id: req.params.id, isDeleted: false });
    if (!vendor) {
      res.status(404).json({ success: false, message: "Vendor not found" });
      return;
    }

    const updatedVendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    // Log activity
    await ActivityLog.create({
      userId: req.user?.id,
      action: "Updated Vendor",
      entity: "Vendor",
      entityId: vendor._id.toString(),
      details: vendor.companyName,
    });

    res.status(200).json({ success: true, data: updatedVendor });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to update vendor", error: error.message });
  }
};

// Soft delete vendor
export const deleteVendor = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const vendor = await Vendor.findOne({ _id: req.params.id, isDeleted: false });
    if (!vendor) {
      res.status(404).json({ success: false, message: "Vendor not found" });
      return;
    }

    vendor.isDeleted = true;
    vendor.status = "Inactive";
    await vendor.save();

    // Log activity
    await ActivityLog.create({
      userId: req.user?.id,
      action: "Deleted Vendor",
      entity: "Vendor",
      entityId: vendor._id.toString(),
      details: vendor.companyName,
    });

    res.status(200).json({ success: true, message: "Vendor deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ success: false, message: "Failed to delete vendor", error: error.message });
  }
};
