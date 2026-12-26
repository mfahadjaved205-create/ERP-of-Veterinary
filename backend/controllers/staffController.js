
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");

// Validate MongoDB ID
const isValidId = (id) => {
  return (
    typeof id === "string" &&
    /^[0-9a-fA-F]{24}$/.test(id)
  );
};

// Create Staff
const createStaff = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const staff = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      role: role || "staff"
    });

    const staffData = staff.toObject();
    delete staffData.password;

    return res.status(201).json({
      success: true,
      message: "Staff created successfully",
      data: staffData
    });

  } catch (error) {
    console.error("Create Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create staff member"
    });
  }
};


// Get All Staff
const getAllStaff = async (req, res) => {
  try {
    const staff = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: staff.length,
      data: staff
    });

  } catch (error) {
    console.error("Get All Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch staff members"
    });
  }
};


// Get Staff By ID
const getStaffById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID"
      });
    }

    const staff = await User.findById(id)
      .select("-password");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: staff
    });

  } catch (error) {
    console.error("Get Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch staff member"
    });
  }
};


// Update Staff
const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, role, status } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID"
      });
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (role !== undefined) updateData.role = role;
    if (status !== undefined) updateData.status = status;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update"
      });
    }

    const existingStaff = await User.findById(id);

    if (!existingStaff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    // Prevent self role/status changes
    if (existingStaff._id.toString() === req.user._id.toString()) {
      if (role !== undefined || status !== undefined) {
        return res.status(403).json({
          success: false,
          message: "You cannot change your own role or status"
        });
      }
    }

    // Validate role
    if (
      role !== undefined &&
      !["admin", "veterinarian", "receptionist", "staff"].includes(role)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role"
      });
    }

    // Validate status
    if (
      status !== undefined &&
      !["active", "inactive", "suspended"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff status"
      });
    }

    // Validate name
    if (name !== undefined && !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty"
      });
    }

    // Prevent removing the last active admin
    if (
      existingStaff.role === "admin" &&
      existingStaff.status === "active"
    ) {
      const willLoseAdminAccess =
        (role !== undefined && role !== "admin") ||
        (status !== undefined && status !== "active");

      if (willLoseAdminAccess) {
        const activeAdminCount = await User.countDocuments({
          role: "admin",
          status: "active"
        });

        if (activeAdminCount <= 1) {
          return res.status(403).json({
            success: false,
            message: "Cannot demote or deactivate the last active admin"
          });
        }
      }
    }

    const staff = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Staff updated successfully",
      data: staff
    });

  } catch (error) {
    console.error("Update Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update staff member"
    });
  }
};


// Delete Staff
const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID"
      });
    }

    const staff = await User.findById(id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    // Prevent self deletion
    if (staff._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete your own account"
      });
    }

    // Prevent deletion of last active admin
    if (staff.role === "admin" && staff.status === "active") {
      const activeAdminCount = await User.countDocuments({
        role: "admin",
        status: "active"
      });

      if (activeAdminCount <= 1) {
        return res.status(403).json({
          success: false,
          message: "Cannot delete the last active admin"
        });
      }
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Staff deleted successfully"
    });

  } catch (error) {
    console.error("Delete Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete staff member"
    });
  }
};


module.exports = {
  createStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  deleteStaff
};
