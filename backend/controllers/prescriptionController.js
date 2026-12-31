const Prescription = require("../models/Prescription");
const Owner = require("../models/Owner");
const Animal = require("../models/Animal");
const Counter = require("../models/Counter");

// Create Prescription
const createPrescription = async (req, res) => {
  try {
    const {
      owner,
      animal,
      veterinarian,
      prescriptionDate,
      medicines,
      notes
    } = req.body;

    if (!owner || !animal || !medicines || !Array.isArray(medicines) || medicines.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Owner, animal and at least one medicine are required"
      });
    }

    const ownerExists = await Owner.findOne({
      ownerId: Number(owner)
    });

    if (!ownerExists) {
      return res.status(404).json({
        success: false,
        message: "Owner not found"
      });
    }

    const animalExists = await Animal.findOne({
      animalId: Number(animal),
      owner: ownerExists._id
    });

    if (!animalExists) {
      return res.status(404).json({
        success: false,
        message: "Animal not found for this owner"
      });
    }

    const parsedDate = prescriptionDate
      ? new Date(prescriptionDate)
      : new Date();

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid prescription date"
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "prescriptionId" },
      { $inc: { sequence: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    const prescription = await Prescription.create({
      prescriptionId: counter.sequence,
      owner: ownerExists._id,
      animal: animalExists._id,
      veterinarian,
      prescriptionDate: parsedDate,
      medicines,
      notes
    });

    return res.status(201).json({
      success: true,
      message: "Prescription created successfully",
      data: prescription
    });

  } catch (error) {
    console.error("Create Prescription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get All Prescriptions
const getAllPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find()
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed")
      .sort({ prescriptionDate: -1 });

    return res.status(200).json({
      success: true,
      count: prescriptions.length,
      data: prescriptions
    });

  } catch (error) {
    console.error("Get Prescriptions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get Single Prescription
const getPrescriptionById = async (req, res) => {
  try {
    const prescriptionId = Number(req.params.id);

    if (!Number.isInteger(prescriptionId) || prescriptionId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid prescription ID"
      });
    }

    const prescription = await Prescription.findOne({ prescriptionId })
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed");

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: prescription
    });

  } catch (error) {
    console.error("Get Prescription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Update Prescription
const updatePrescription = async (req, res) => {
  try {
    const prescriptionId = Number(req.params.id);

    if (!Number.isInteger(prescriptionId) || prescriptionId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid prescription ID"
      });
    }

    const prescription = await Prescription.findOne({ prescriptionId });

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found"
      });
    }

    const allowedFields = [
      "veterinarian",
      "prescriptionDate",
      "medicines",
      "notes"
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.prescriptionDate !== undefined) {
      const parsedDate = new Date(updateData.prescriptionDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid prescription date"
        });
      }

      updateData.prescriptionDate = parsedDate;
    }

    if (updateData.medicines !== undefined) {
      if (
        !Array.isArray(updateData.medicines) ||
        updateData.medicines.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: "At least one medicine is required"
        });
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    const updatedPrescription = await Prescription.findOneAndUpdate(
      { prescriptionId },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    )
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed");

    return res.status(200).json({
      success: true,
      message: "Prescription updated successfully",
      data: updatedPrescription
    });

  } catch (error) {
    console.error("Update Prescription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Delete Prescription
const deletePrescription = async (req, res) => {
  try {
    const prescriptionId = Number(req.params.id);

    if (!Number.isInteger(prescriptionId) || prescriptionId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid prescription ID"
      });
    }

    const prescription = await Prescription.findOneAndDelete({
      prescriptionId
    });

    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Prescription deleted successfully"
    });

  } catch (error) {
    console.error("Delete Prescription Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};
module.exports = {
  createPrescription,
  getAllPrescriptions,
  getPrescriptionById,
  updatePrescription,
  deletePrescription
};