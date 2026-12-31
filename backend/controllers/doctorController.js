const Doctor = require("../models/Doctor");

// Get all doctors of logged-in owner's clinic
const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({
      clinicId: req.user.clinicId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    console.error("Get Doctors Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load doctors",
    });
  }
};

// Add doctor
const createDoctor = async (req, res) => {
  try {
    const { name, specialization, phone, email } = req.body;

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof specialization !== "string" ||
      specialization.trim().length < 2
    ) {
      return res.status(400).json({
        success: false,
        message: "Doctor name and specialization are required",
      });
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor email",
      });
    }

    const doctor = await Doctor.create({
      clinicId: req.user.clinicId,
      name: name.trim(),
      specialization: specialization.trim(),
      phone: typeof phone === "string" ? phone.trim() : "",
      email: typeof email === "string" ? email.trim().toLowerCase() : "",
    });

    return res.status(201).json({
      success: true,
      message: "Doctor added successfully",
      data: doctor,
    });
  } catch (error) {
    console.error("Create Doctor Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add doctor",
    });
  }
};

// Update doctor
const updateDoctor = async (req, res) => {
  try {
    const { name, specialization, phone, email } = req.body;

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof specialization !== "string" ||
      specialization.trim().length < 2
    ) {
      return res.status(400).json({
        success: false,
        message: "Doctor name and specialization are required",
      });
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor email",
      });
    }

    const doctor = await Doctor.findOneAndUpdate(
      {
        _id: req.params.id,
        clinicId: req.user.clinicId,
      },
      {
        $set: {
          name: name.trim(),
          specialization: specialization.trim(),
          phone: typeof phone === "string" ? phone.trim() : "",
          email: typeof email === "string" ? email.trim().toLowerCase() : "",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      data: doctor,
    });
  } catch (error) {
    console.error("Update Doctor Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update doctor",
    });
  }
};

// Delete doctor
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findOneAndDelete({
      _id: req.params.id,
      clinicId: req.user.clinicId,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctor deleted successfully",
    });
  } catch (error) {
    console.error("Delete Doctor Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete doctor",
    });
  }
};

module.exports = {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
};