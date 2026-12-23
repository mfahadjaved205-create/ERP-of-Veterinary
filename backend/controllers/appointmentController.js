const Appointment = require("../models/Appointment");
const Owner = require("../models/Owner");
const Animal = require("../models/Animal");
const Counter = require("../models/Counter");

// Register New Appointment
const createAppointment = async (req, res) => {
  try {
    const {
      owner,
      animal,
      veterinarian,
      appointmentDate,
      reason,
      notes
    } = req.body;

    if (!owner || !animal || !appointmentDate || !reason) {
      return res.status(400).json({
        success: false,
        message: "Owner, animal, appointment date and reason are required"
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

    const parsedDate = new Date(appointmentDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment date"
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "appointmentId" },
      { $inc: { sequence: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    const appointment = await Appointment.create({
      appointmentId: counter.sequence,
      owner: ownerExists._id,
      animal: animalExists._id,
      veterinarian,
      appointmentDate: parsedDate,
      reason,
      notes
    });

    return res.status(201).json({
      success: true,
      message: "Appointment created successfully",
      data: appointment
    });

  } catch (error) {
    console.error("Create Appointment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get All Appointments
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed")
      .sort({ appointmentDate: 1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });

  } catch (error) {
    console.error("Get Appointments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get Single Appointment
const getAppointmentById = async (req, res) => {
  try {
    const appointmentId = Number(req.params.id);

    if (!Number.isInteger(appointmentId) || appointmentId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    const appointment = await Appointment.findOne({ appointmentId })
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species breed");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: appointment
    });

  } catch (error) {
    console.error("Get Appointment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Update Appointment
const updateAppointment = async (req, res) => {
  try {
    const appointmentId = Number(req.params.id);

    if (!Number.isInteger(appointmentId) || appointmentId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    const appointment = await Appointment.findOne({ appointmentId });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    const allowedFields = [
      "veterinarian",
      "reason",
      "status",
      "notes",
      "appointmentDate"
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.appointmentDate !== undefined) {
      const parsedDate = new Date(updateData.appointmentDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment date"
        });
      }

      updateData.appointmentDate = parsedDate;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    const updatedAppointment = await Appointment.findOneAndUpdate(
      { appointmentId },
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
      message: "Appointment updated successfully",
      data: updatedAppointment
    });

  } catch (error) {
    console.error("Update Appointment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Delete Appointment
const deleteAppointment = async (req, res) => {
  try {
    const appointmentId = Number(req.params.id);

    if (!Number.isInteger(appointmentId) || appointmentId < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    const appointment = await Appointment.findOneAndDelete({
      appointmentId
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Appointment deleted successfully"
    });

  } catch (error) {
    console.error("Delete Appointment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};
module.exports = {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment
};