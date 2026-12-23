const bcrypt = require("bcryptjs");
const User = require("../models/User");


const createStaff = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;

    // Check duplicate email
    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create staff account
    const staff = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: role || "staff"
    });

    // Remove password from response
    const staffData = staff.toObject();
    delete staffData.password;

    return res.status(201).json({
      success: true,
      message: "Staff created successfully",
      data: staffData
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// Get All Staff
const getAllStaff = async (req, res) => {
  try {
    const staff = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: staff.length,
      data: staff
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get Staff By ID
const getStaffById = async (req, res) => {
  try {
    const staff = await User.findById(req.params.id)
      .select("-password");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    res.status(200).json({
      success: true,
      data: staff
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Update Staff
const updateStaff = async (req, res) => {
  try {
    const {
      name,
      phone,
      role,
      status
    } = req.body;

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

    if (
      updateData.role &&
      !["admin", "veterinarian", "receptionist", "staff"].includes(updateData.role)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role"
      });
    }

    if (
      updateData.status &&
      !["active", "inactive", "suspended"].includes(updateData.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff status"
      });
    }

    if (updateData.name !== undefined && !updateData.name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty"
      });
    }

    const staff = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Staff updated successfully",
      data: staff
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Staff
const deleteStaff = async (req, res) => {
  try {
    const staff = await User.findByIdAndDelete(req.params.id);

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Staff deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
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
