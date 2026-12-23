const Visit = require("../models/Visit");
const Owner = require("../models/Owner");
const Animal = require("../models/Animal");
const Counter = require("../models/Counter");

// Create Medical Visit
const createVisit = async (req, res) => {
  try {
    const {
      owner,
      animal,
      veterinarian,
      visitDate,
      symptoms,
      diagnosis,
      treatment,
      temperature,
      weight,
      notes,
      followUpDate
    } = req.body;

    if (!owner || !animal || !symptoms || !diagnosis || !treatment) {
      return res.status(400).json({
        success: false,
        message: "Owner, animal, symptoms, diagnosis and treatment are required"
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

    const parsedVisitDate = visitDate ? new Date(visitDate) : new Date();

    if (Number.isNaN(parsedVisitDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit date"
      });
    }

    let parsedFollowUpDate;

    if (followUpDate) {
      parsedFollowUpDate = new Date(followUpDate);

      if (Number.isNaN(parsedFollowUpDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid follow-up date"
        });
      }
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "visitId" },
      { $inc: { sequence: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    const visit = await Visit.create({
      visitId: counter.sequence,
      owner: ownerExists._id,
      animal: animalExists._id,
      veterinarian,
      visitDate: parsedVisitDate,
      symptoms,
      diagnosis,
      treatment,
      temperature,
      weight,
      notes,
      followUpDate: parsedFollowUpDate
    });

    return res.status(201).json({
      success: true,
      message: "Medical visit created successfully",
      data: visit
    });

  } catch (error) {
    console.error("Create Visit Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get All Medical Visits
const getAllVisits = async (req, res) => {
  try {
    const visits = await Visit.find()
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed")
      .sort({ visitDate: -1 });

    return res.status(200).json({
      success: true,
      count: visits.length,
      data: visits
    });

  } catch (error) {
    console.error("Get Visits Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get Single Medical Visit
const getVisitById = async (req, res) => {
  try {
    const visitId = Number(req.params.id);

    if (!Number.isInteger(visitId) || visitId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit ID"
      });
    }

    const visit = await Visit.findOne({ visitId })
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed");

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Medical visit not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: visit
    });

  } catch (error) {
    console.error("Get Visit Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};
// Update Medical Visit
const updateVisit = async (req, res) => {
  try {
    const visitId = Number(req.params.id);

    if (!Number.isInteger(visitId) || visitId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit ID"
      });
    }

    const visit = await Visit.findOne({ visitId });

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Medical visit not found"
      });
    }

    const allowedFields = [
      "veterinarian",
      "visitDate",
      "symptoms",
      "diagnosis",
      "treatment",
      "temperature",
      "weight",
      "notes",
      "followUpDate"
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.visitDate !== undefined) {
      const parsedDate = new Date(updateData.visitDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid visit date"
        });
      }

      updateData.visitDate = parsedDate;
    }

    if (updateData.followUpDate !== undefined) {
      if (updateData.followUpDate === null || updateData.followUpDate === "") {
        updateData.followUpDate = undefined;
      } else {
        const parsedDate = new Date(updateData.followUpDate);

        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid follow-up date"
          });
        }

        updateData.followUpDate = parsedDate;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    const updatedVisit = await Visit.findOneAndUpdate(
      { visitId },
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
      message: "Medical visit updated successfully",
      data: updatedVisit
    });

  } catch (error) {
    console.error("Update Visit Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Delete Medical Visit
const deleteVisit = async (req, res) => {
  try {
    const visitId = Number(req.params.id);

    if (!Number.isInteger(visitId) || visitId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit ID"
      });
    }

    const visit = await Visit.findOneAndDelete({ visitId });

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Medical visit not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medical visit deleted successfully"
    });

  } catch (error) {
    console.error("Delete Visit Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  createVisit,
  getAllVisits,
  getVisitById,
  updateVisit,
  deleteVisit
};