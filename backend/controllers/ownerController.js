
const Owner = require("../models/Owner");
const Counter = require("../models/Counter");

// Register New Owner
const createOwner = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      alternatePhone,
      address,
      city,
      notes
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Owner name and phone are required"
      });
    }

    // Generate automatic Owner ID
    const counter = await Counter.findOneAndUpdate(
      { name: "ownerId" },
      { $inc: { sequence: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    const owner = await Owner.create({
      ownerId: counter.sequence,
      name,
      email,
      phone,
      alternatePhone,
      address,
      city,
      notes
    });

    return res.status(201).json({
      success: true,
      message: "Owner registered successfully",
      data: owner
    });

  } catch (error) {
    console.error("Create Owner Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get All Owners
const getAllOwners = async (req, res) => {
  try {
    const owners = await Owner.find().sort({
      createdAt: -1
    });

    return res.status(200).json({
      success: true,
      count: owners.length,
      data: owners
    });

  } catch (error) {
    console.error("Get Owners Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get Single Owner By ID
const getOwnerById = async (req, res) => {
  try {
    const ownerId = Number(req.params.id);

    if (!Number.isInteger(ownerId) || ownerId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID"
      });
    }

    const owner = await Owner.findOne({ ownerId });

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: owner
    });

  } catch (error) {
    console.error("Get Owner Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


const updateOwner = async (req, res) => {
  try {
    const ownerId = Number(req.params.id);

    if (!Number.isInteger(ownerId) || ownerId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID"
      });
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "alternatePhone",
      "address",
      "city",
      "notes",
      "status"
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    if (
      updateData.name !== undefined &&
      !updateData.name.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Owner name cannot be empty"
      });
    }

    if (
      updateData.phone !== undefined &&
      !updateData.phone.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone number cannot be empty"
      });
    }

    const owner = await Owner.findOneAndUpdate(
      { ownerId },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Owner updated successfully",
      data: owner
    });

  } catch (error) {
    console.error("Update Owner Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


const deleteOwner = async (req, res) => {
  try {
    const ownerId = Number(req.params.id);

    if (!Number.isInteger(ownerId) || ownerId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid owner ID"
      });
    }

    const owner = await Owner.findOneAndDelete({
      ownerId
    });

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: "Owner not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Owner deleted successfully"
    });

  } catch (error) {
    console.error("Delete Owner Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Export All Functions
module.exports = {
  createOwner,
  getAllOwners,
  getOwnerById,
  updateOwner,
  deleteOwner
};
