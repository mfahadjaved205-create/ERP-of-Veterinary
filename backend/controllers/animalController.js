
const Animal = require("../models/Animal");
const Owner = require("../models/Owner");
const Counter = require("../models/Counter");

// Register New Animal
const createAnimal = async (req, res) => {
  try {
    const {
      name,
      species,
      breed,
      gender,
      dateOfBirth,
      color,
      weight,
      owner
    } = req.body;

    if (!name || !species || !gender || !owner) {
      return res.status(400).json({
        success: false,
        message: "Name, species, gender and owner are required"
      });
    }

    // Check Owner
    const ownerExists = await Owner.findOne({
      ownerId: Number(owner)
    });

    if (!ownerExists) {
      return res.status(404).json({
        success: false,
        message: "Owner not found"
      });
    }

    // Generate Automatic Animal ID
    const counter = await Counter.findOneAndUpdate(
      { name: "animalId" },
      { $inc: { sequence: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    const animal = await Animal.create({
      animalId: counter.sequence,
      name,
      species,
      breed,
      gender,
      dateOfBirth,
      color,
      weight,
      owner: ownerExists._id
    });

    return res.status(201).json({
      success: true,
      message: "Animal registered successfully",
      data: animal
    });

  } catch (error) {
    console.error("Create Animal Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get All Animals
const getAllAnimals = async (req, res) => {
  try {
    const animals = await Animal.find()
      .populate("owner", "ownerId name phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: animals.length,
      data: animals
    });

  } catch (error) {
    console.error("Get Animals Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get Single Animal
const getAnimalById = async (req, res) => {
  try {
    const animalId = Number(req.params.id);

    if (!Number.isInteger(animalId) || animalId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid animal ID"
      });
    }

    const animal = await Animal.findOne({ animalId })
      .populate("owner", "ownerId name phone");

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: "Animal not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: animal
    });

  } catch (error) {
    console.error("Get Animal Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


const updateAnimal = async (req, res) => {
  try {
    const animalId = Number(req.params.id);

    if (!Number.isInteger(animalId) || animalId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid animal ID"
      });
    }

    const allowedFields = [
      "name",
      "species",
      "breed",
      "gender",
      "dateOfBirth",
      "color",
      "weight"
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
      (typeof updateData.name !== "string" ||
        !updateData.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Animal name cannot be empty"
      });
    }

    const animal = await Animal.findOneAndUpdate(
      { animalId },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    ).populate("owner", "ownerId name phone");

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: "Animal not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Animal updated successfully",
      data: animal
    });

  } catch (error) {
    console.error("Update Animal Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


const deleteAnimal = async (req, res) => {
  try {
    const animalId = Number(req.params.id);

    if (!Number.isInteger(animalId) || animalId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid animal ID"
      });
    }

    const animal = await Animal.findOneAndDelete({
      animalId
    });

    if (!animal) {
      return res.status(404).json({
        success: false,
        message: "Animal not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Animal deleted successfully"
    });

  } catch (error) {
    console.error("Delete Animal Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


module.exports = {
   createAnimal,
  getAllAnimals,
  getAnimalById,
  updateAnimal,
  deleteAnimal
};
