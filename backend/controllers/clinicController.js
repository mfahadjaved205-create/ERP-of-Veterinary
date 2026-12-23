const Counter = require("../models/Counter");
const Clinic = require("../models/Clinic");

// Register Clinic

const registerClinic = async (req, res) => {
  try {
    const { name, email, phone, address, clinicType } = req.body;

    if (!name || !email || !phone || !address) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    const existingClinic = await Clinic.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingClinic) {
      return res.status(409).json({
        success: false,
        message: "Clinic with this email already exists"
      });
    }

    // Generate next numeric clinic ID
    const counter = await Counter.findOneAndUpdate(
      { name: "clinicId" },
      { $inc: { sequence: 1 } },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    // Register clinic with numeric ID
    const clinic = await Clinic.create({
      clinicId: counter.sequence,
      name,
      email,
      phone,
      address,
      clinicType
    });

    return res.status(201).json({
      success: true,
      message: "Clinic registered successfully",
      data: clinic
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get All Clinics
const getAllClinics = async (req, res) => {
  try {
    const clinics = await Clinic.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalClinics: clinics.length,
      data: clinics
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get Single Clinic

const getClinicById = async (req, res) => {
  try {
    const clinicId = Number(req.params.id);

    if (!Number.isInteger(clinicId) || clinicId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clinic ID"
      });
    }

    const clinic = await Clinic.findOne({ clinicId });

    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: "Clinic not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: clinic
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Update Clinic

const updateClinic = async (req, res) => {
  try {
    const clinicId = Number(req.params.id);

    if (!Number.isInteger(clinicId) || clinicId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clinic ID"
      });
    }

    const {
      name,
      email,
      phone,
      address,
      clinicType,
      status
    } = req.body;

    if (email) {
      const existingClinic = await Clinic.findOne({
        email: email.toLowerCase().trim(),
        clinicId: { $ne: clinicId }
      });

      if (existingClinic) {
        return res.status(409).json({
          success: false,
          message: "Email already belongs to another clinic"
        });
      }
    }

    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email.toLowerCase().trim();
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (clinicType !== undefined) updateData.clinicType = clinicType;
    if (status !== undefined) updateData.status = status;

    const clinic = await Clinic.findOneAndUpdate(
      { clinicId },
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    );

    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: "Clinic not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Clinic updated successfully",
      data: clinic
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Delete Clinic

const deleteClinic = async (req, res) => {
  try {
    const clinicId = Number(req.params.id);

    if (!Number.isInteger(clinicId) || clinicId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clinic ID"
      });
    }

    const clinic = await Clinic.findOneAndDelete({ clinicId });

    if (!clinic) {
      return res.status(404).json({
        success: false,
        message: "Clinic not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Clinic deleted successfully"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


module.exports = {
  registerClinic,
  getAllClinics,
  getClinicById,
  updateClinic,
  deleteClinic
};
