import { Request, Response } from "express";
import User from "../models/User";
import Vendor from "../models/Vendor";
import { apiSuccess, apiError } from "../middlewares/api-middleware";
import { ActivityLog } from "../models/ActivityLog";
import { AuthenticatedRequest } from "../middlewares/api-middleware";

export const getUsers = async (req: Request, res: Response) => {
  try {
    const { search, role, status } = req.query;
    
    const query: any = {};
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }
    if (role && role !== "All Roles") query.role = role;
    if (status && status !== "All Status") query.isActive = status === "Active";

    const users = await User.find(query).sort({ createdAt: -1 });
    return apiSuccess(res, users);
  } catch (error) {
    console.error("[GET_USERS]", error);
    return apiError(res, "Failed to fetch users", 500);
  }
};

export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return apiError(res, "User not found", 404);
    return apiSuccess(res, user);
  } catch (error) {
    console.error("[GET_USER_BY_ID]", error);
    return apiError(res, "Failed to fetch user", 500);
  }
};

export const createUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { fullName, email, password, role, phone, companyName, businessAddress } = req.body;
    
    if (!fullName || !email || !password || !role) {
      return apiError(res, "Missing required fields", 400);
    }

    if (role === "Vendor") {
      if (!companyName || !businessAddress) {
        return apiError(res, "Company Name and Business Address are required for vendors", 400);
      }
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return apiError(res, "Email already in use", 400);
    }

    // Check if Vendor email is already in use
    if (role === "Vendor") {
      const existingVendor = await Vendor.findOne({ email: email.toLowerCase(), isDeleted: false });
      if (existingVendor) {
        return apiError(res, "A vendor with this email already exists", 400);
      }
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase(),
      password,
      role,
      phone,
      isActive: true
    });

    if (role === "Vendor") {
      await Vendor.create({
        vendorName: fullName,
        companyName,
        email: email.toLowerCase(),
        contactNumber: phone || "",
        businessAddress,
        status: "Active",
        isDeleted: false
      });
    }

    await ActivityLog.create({
      userId: req.user?.id,
      action: "Created User",
      entity: "User",
      entityId: user._id.toString(),
      details: `Created user ${email} (${role})`,
    });

    return apiSuccess(res, user, "User created successfully", 201);
  } catch (error) {
    console.error("[CREATE_USER]", error);
    return apiError(res, "Failed to create user", 500);
  }
};

export const updateUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { fullName, email, role, phone } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) return apiError(res, "User not found", 404);

    let oldEmail = user.email;

    if (email && email.toLowerCase() !== user.email) {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return apiError(res, "Email already in use", 400);
      }
      user.email = email.toLowerCase();
    }

    if (fullName) user.fullName = fullName;
    if (role) user.role = role;
    if (phone !== undefined) user.phone = phone;

    await user.save();

    // Sync Vendor profile if applicable
    if (user.role === "Vendor") {
      const vendor = await Vendor.findOne({ email: oldEmail, isDeleted: false });
      if (vendor) {
        if (fullName) vendor.vendorName = fullName;
        if (email) vendor.email = email.toLowerCase();
        if (phone !== undefined) vendor.contactNumber = phone;
        await vendor.save();
      }
    }

    await ActivityLog.create({
      userId: req.user?.id,
      action: "Updated User",
      entity: "User",
      entityId: user._id.toString(),
      details: `Updated profile for ${user.email}`,
    });

    return apiSuccess(res, user, "User updated successfully");
  } catch (error) {
    console.error("[UPDATE_USER]", error);
    return apiError(res, "Failed to update user", 500);
  }
};

export const updateUserStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) return apiError(res, "User not found", 404);

    if (user.email === "admin@procura.local") {
      return apiError(res, "Cannot deactivate the super administrator", 403);
    }
    
    if (String(user._id) === String(req.user?.id)) {
      return apiError(res, "You cannot deactivate your own account", 403);
    }

    user.isActive = isActive;
    await user.save();

    if (user.role === "Vendor") {
      const vendor = await Vendor.findOne({ email: user.email, isDeleted: false });
      if (vendor) {
        vendor.status = isActive ? "Active" : "Inactive";
        await vendor.save();
      }
    }

    await ActivityLog.create({
      userId: req.user?.id,
      action: isActive ? "Activated User" : "Deactivated User",
      entity: "User",
      entityId: user._id.toString(),
      details: `${isActive ? "Activated" : "Deactivated"} user ${user.email}`,
    });

    return apiSuccess(res, user, `User ${isActive ? "activated" : "deactivated"} successfully`);
  } catch (error) {
    console.error("[UPDATE_USER_STATUS]", error);
    return apiError(res, "Failed to update user status", 500);
  }
};

export const deleteUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return apiError(res, "User not found", 404);

    if (user.email === "admin@procura.local") {
      return apiError(res, "Cannot delete the super administrator", 403);
    }

    if (String(user._id) === String(req.user?.id)) {
      return apiError(res, "You cannot delete your own account", 403);
    }

    if (user.role === "Vendor") {
      const vendor = await Vendor.findOne({ email: user.email, isDeleted: false });
      if (vendor) {
        vendor.isDeleted = true;
        await vendor.save();
      }
    }

    await User.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      userId: req.user?.id,
      action: "Deleted User",
      entity: "User",
      entityId: req.params.id,
      details: `Deleted user ${user.email}`,
    });

    return apiSuccess(res, null, "User deleted successfully");
  } catch (error) {
    console.error("[DELETE_USER]", error);
    return apiError(res, "Failed to delete user", 500);
  }
};
