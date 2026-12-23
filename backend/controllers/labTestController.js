
const LabTest = require("../models/LabTest");
const Owner = require("../models/Owner");
const Animal = require("../models/Animal");
const Counter = require("../models/Counter");

// Create Lab Test
const createLabTest = async (req, res) => {
  try {
    const {
      owner,
      animal,
      veterinarian,
      testName,
      testDate,
      sampleType,
      result,
      normalRange,
      unit,
      status,
      notes
    } = req.body;

    if (!owner || !animal || !testName) {
      return res.status(400).json({
        success: false,
        message: "Owner, animal and test name are required"
      });
    }

    const ownerRecord = await Owner.findOne({ ownerId: Number(owner) });

    if (!ownerRecord) {
      return res.status(404).json({
        success: false,
        message: "Owner not found"
      });
    }

    const animalRecord = await Animal.findOne({
      animalId: Number(animal),
      owner: ownerRecord._id
    });

    if (!animalRecord) {
      return res.status(404).json({
        success: false,
        message: "Animal not found for this owner"
      });
    }

    let parsedDate;

    if (testDate !== undefined) {
      parsedDate = new Date(testDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid test date"
        });
      }
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "labTestId" },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const labTest = await LabTest.create({
      labTestId: counter.sequence,
      owner: ownerRecord._id,
      animal: animalRecord._id,
      veterinarian,
      testName,
      testDate: parsedDate,
      sampleType,
      result,
      normalRange,
      unit,
      status,
      notes
    });

    return res.status(201).json({
      success: true,
      message: "Lab test created successfully",
      data: labTest
    });

  } catch (error) {
    console.error("Create Lab Test Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get All Lab Tests
const getAllLabTests = async (req, res) => {
  try {
    const labTests = await LabTest.find()
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: labTests.length,
      data: labTests
    });

  } catch (error) {
    console.error("Get Lab Tests Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get Single Lab Test
const getLabTestById = async (req, res) => {
  try {
    const labTestId = Number(req.params.id);

    if (!Number.isInteger(labTestId) || labTestId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab test ID"
      });
    }

    const labTest = await LabTest.findOne({ labTestId })
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed");

    if (!labTest) {
      return res.status(404).json({
        success: false,
        message: "Lab test not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: labTest
    });

  } catch (error) {
    console.error("Get Lab Test Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


const updateLabTest = async (req, res) => {
  try {
    const labTestId = Number(req.params.id);

    if (!Number.isInteger(labTestId) || labTestId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab test ID"
      });
    }

    const allowedFields = [
      "veterinarian",
      "testName",
      "testDate",
      "sampleType",
      "result",
      "normalRange",
      "unit",
      "status",
      "notes"
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.testName !== undefined && !updateData.testName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Test name cannot be empty"
      });
    }

    if (updateData.testDate !== undefined) {
      const parsedDate = new Date(updateData.testDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid test date"
        });
      }

      updateData.testDate = parsedDate;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    const updatedLabTest = await LabTest.findOneAndUpdate(
      { labTestId },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    )
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed");

    if (!updatedLabTest) {
      return res.status(404).json({
        success: false,
        message: "Lab test not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lab test updated successfully",
      data: updatedLabTest
    });

  } catch (error) {
    console.error("Update Lab Test Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


const deleteLabTest = async (req, res) => {
  try {
    const labTestId = Number(req.params.id);

    if (!Number.isInteger(labTestId) || labTestId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab test ID"
      });
    }

    const labTest = await LabTest.findOneAndDelete({ labTestId });

    if (!labTest) {
      return res.status(404).json({
        success: false,
        message: "Lab test not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Lab test deleted successfully"
    });

  } catch (error) {
    console.error("Delete Lab Test Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};



module.exports = {
  createLabTest,
  getAllLabTests,
  getLabTestById,
  updateLabTest,
  deleteLabTest
};
