
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Validate MongoDB ID
const isValidId = (id) => {
  return (
    typeof id === "string" &&
    /^[0-9a-fA-F]{24}$/.test(id)
  );
};


const staffRoles = [
  "veterinarian",
  "receptionist",
  "staff",
  "lab_technician",
  "pharmacist",
  "assistant",
  "accountant",
  "security_guard",
  "cleaner",
  "office_boy",
  "driver",
  "cook",
  "store_keeper",
  "other"
];

const staffStatuses = [
  "active",
  "inactive",
  "suspended",
  "on_leave"
];

// Create Staff
const createStaff = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      department,
      joiningDate,
      salary,
      status
    } = req.body;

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
      role: role || "staff",
      department: department || "Administration",
      joiningDate,
      salary: salary ?? 0,
      status: status || "active",
      clinicId: req.user.clinicId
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


// Get All Staff Of Current Clinic
const getAllStaff = async (req, res) => {
  try {
    const staff = await User.find({
      clinicId: req.user.clinicId,
      role: { $ne: "admin" }
    })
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

    const staff = await User.findOne({
      _id: id,
      clinicId: req.user.clinicId,
      role: { $ne: "admin" }
    }).select("-password");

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

    const {
      name,
      phone,
      role,
      department,
      joiningDate,
      salary,
      status
    } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID"
      });
    }

    const existingStaff = await User.findOne({
      _id: id,
      clinicId: req.user.clinicId,
      role: { $ne: "admin" }
    });

    if (!existingStaff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    // Owner cannot modify their own account through Staff Management
    if (existingStaff._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot modify your own account here"
      });
    }

    if (role !== undefined && !staffRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role"
      });
    }

    if (status !== undefined && !staffStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff status"
      });
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (phone !== undefined) updateData.phone = phone;
    if (role !== undefined) updateData.role = role;
    if (department !== undefined) updateData.department = department.trim();
    if (joiningDate !== undefined) updateData.joiningDate = joiningDate;
    if (salary !== undefined) updateData.salary = salary;
    if (status !== undefined) updateData.status = status;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided for update"
      });
    }

    const updatedStaff = await User.findOneAndUpdate(
      {
        _id: id,
        clinicId: req.user.clinicId,
        role: { $ne: "admin" }
      },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "Staff updated successfully",
      data: updatedStaff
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

    const staff = await User.findOne({
      _id: id,
      clinicId: req.user.clinicId,
      role: { $ne: "admin" }
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found"
      });
    }

    // Prevent owner self-deletion
    if (staff._id.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete your own account"
      });
    }

    await User.deleteOne({
      _id: id,
      clinicId: req.user.clinicId,
      role: { $ne: "admin" }
    });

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
