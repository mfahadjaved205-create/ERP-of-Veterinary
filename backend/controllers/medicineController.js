
const Medicine = require("../models/Medicine");
const Counter = require("../models/Counter");

// Create Medicine
const createMedicine = async (req, res) => {
  try {
    const {
      medicineName,
      category,
      manufacturer,
      description,
      unit,
      purchasePrice,
      sellingPrice,
      stockQuantity,
      minimumStock,
      expiryDate,
      status
    } = req.body;

    if (!medicineName || !medicineName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Medicine name is required"
      });
    }

    const numericFields = {
      purchasePrice,
      sellingPrice,
      stockQuantity,
      minimumStock
    };

    for (const [field, value] of Object.entries(numericFields)) {
      if (
        value !== undefined &&
        (!Number.isFinite(Number(value)) || Number(value) < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a valid non-negative number`
        });
      }
    }

    let parsedExpiryDate;

    if (expiryDate !== undefined && expiryDate !== "") {
      parsedExpiryDate = new Date(expiryDate);

      if (Number.isNaN(parsedExpiryDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid expiry date"
        });
      }
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "medicineId" },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const medicine = await Medicine.create({
      medicineId: counter.sequence,
      medicineName,
      category,
      manufacturer,
      description,
      unit,
      purchasePrice,
      sellingPrice,
      stockQuantity,
      minimumStock,
      expiryDate: parsedExpiryDate,
      status
    });

    return res.status(201).json({
      success: true,
      message: "Medicine created successfully",
      data: medicine
    });

  } catch (error) {
    console.error("Create Medicine Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get All Medicines
const getAllMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: medicines.length,
      data: medicines
    });

  } catch (error) {
    console.error("Get Medicines Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get Single Medicine
const getMedicineById = async (req, res) => {
  try {
    const medicineId = Number(req.params.id);

    if (!Number.isInteger(medicineId) || medicineId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid medicine ID"
      });
    }

    const medicine = await Medicine.findOne({ medicineId });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: medicine
    });

  } catch (error) {
    console.error("Get Medicine Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


const updateMedicine = async (req, res) => {
  try {
    const medicineId = Number(req.params.id);

    if (!Number.isInteger(medicineId) || medicineId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid medicine ID"
      });
    }

    const allowedFields = [
      "medicineName",
      "category",
      "manufacturer",
      "description",
      "unit",
      "purchasePrice",
      "sellingPrice",
      "stockQuantity",
      "minimumStock",
      "expiryDate",
      "status"
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (
      updateData.medicineName !== undefined &&
      (!updateData.medicineName.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Medicine name cannot be empty"
      });
    }

    const numericFields = [
      "purchasePrice",
      "sellingPrice",
      "stockQuantity",
      "minimumStock"
    ];

    for (const field of numericFields) {
      if (
        updateData[field] !== undefined &&
        (
          !Number.isFinite(Number(updateData[field])) ||
          Number(updateData[field]) < 0
        )
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a valid non-negative number`
        });
      }

      if (updateData[field] !== undefined) {
        updateData[field] = Number(updateData[field]);
      }
    }

    if (updateData.expiryDate !== undefined) {
      if (updateData.expiryDate === "") {
        updateData.expiryDate = undefined;
      } else {
        const parsedDate = new Date(updateData.expiryDate);

        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid expiry date"
          });
        }

        updateData.expiryDate = parsedDate;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    const updatedMedicine = await Medicine.findOneAndUpdate(
      { medicineId },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedMedicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      data: updatedMedicine
    });

  } catch (error) {
    console.error("Update Medicine Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


const deleteMedicine = async (req, res) => {
  try {
    const medicineId = Number(req.params.id);

    if (!Number.isInteger(medicineId) || medicineId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid medicine ID"
      });
    }

    const medicine = await Medicine.findOneAndDelete({
      medicineId
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medicine deleted successfully"
    });

  } catch (error) {
    console.error("Delete Medicine Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  createMedicine,
  getAllMedicines,
  getMedicineById,
  updateMedicine,
  deleteMedicine
};
