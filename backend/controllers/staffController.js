
const Staff = require("../models/Staff");

const isValidId = (id) =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

const staffStatuses = [
  "active",
  "inactive",
  "suspended",
  "on_leave"
];

// Create Employee Record
const createStaff = async (req, res) => {
  try {
    const {
      name,
      phone,
      designation,
      department,
      joiningDate,
      salary,
      status
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Employee name is required"
      });
    }

    const staff = await Staff.create({
      name: name.trim(),
      phone: phone || "",
      designation: designation || "General Staff",
      department: department || "General Services",
      joiningDate: joiningDate || null,
      salary: salary ?? 0,
      status: status || "active",
      clinicId: req.user.clinicId
    });

    return res.status(201).json({
      success: true,
      message: "Employee record created successfully",
      data: staff
    });

  } catch (error) {
    console.error("Create Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create employee record"
    });
  }
};

// Get All Employees Of Current Clinic
const getAllStaff = async (req, res) => {
  try {
    const staff = await Staff.find({
      clinicId: req.user.clinicId
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: staff.length,
      data: staff
    });

  } catch (error) {
    console.error("Get All Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch employee records"
    });
  }
};

// Get Employee By ID
const getStaffById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    const staff = await Staff.findOne({
      _id: id,
      clinicId: req.user.clinicId
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Employee record not found"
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
      message: "Unable to fetch employee record"
    });
  }
};

// Update Employee Record
const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    const allowedFields = [
      "name",
      "phone",
      "designation",
      "department",
      "joiningDate",
      "salary",
      "status"
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    if (updateData.name !== undefined) {
      if (!updateData.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Employee name cannot be empty"
        });
      }
      updateData.name = updateData.name.trim();
    }

    if (
      updateData.status !== undefined &&
      !staffStatuses.includes(updateData.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee status"
      });
    }

    const updatedStaff = await Staff.findOneAndUpdate(
      {
        _id: id,
        clinicId: req.user.clinicId
      },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedStaff) {
      return res.status(404).json({
        success: false,
        message: "Employee record not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee record updated successfully",
      data: updatedStaff
    });

  } catch (error) {
    console.error("Update Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update employee record"
    });
  }
};

// Delete Employee Record
const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    const staff = await Staff.findOneAndDelete({
      _id: id,
      clinicId: req.user.clinicId
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Employee record not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee record deleted successfully"
    });

  } catch (error) {
    console.error("Delete Staff Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete employee record"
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
