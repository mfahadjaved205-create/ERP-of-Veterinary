
const Clinic = require("../models/Clinic");

// Get Logged-in Owner's Own Clinic
const getClinicById = async (req, res) => {
  try {
    const clinicId = Number(req.params.id);

    // Validate clinic ID
    if (!Number.isInteger(clinicId) || clinicId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clinic ID"
      });
    }

    // Prevent access to another clinic
    if (clinicId !== req.user.clinicId) {
      return res.status(403).json({
        success: false,
        message: "You cannot access another clinic"
      });
    }

    const clinic = await Clinic.findOne({
      clinicId: req.user.clinicId
    });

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
    console.error("Get Clinic Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Update Logged-in Owner's Own Clinic
const updateClinic = async (req, res) => {
  try {
    const clinicId = Number(req.params.id);

    if (!Number.isInteger(clinicId) || clinicId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clinic ID"
      });
    }

    // Prevent updating another clinic
    if (clinicId !== req.user.clinicId) {
      return res.status(403).json({
        success: false,
        message: "You cannot update another clinic"
      });
    }

    const {
      name,
      email,
      phone,
      address,
      clinicType
    } = req.body;

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Clinic name must contain at least 2 characters"
        });
      }

      updateData.name = name.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !email.includes("@")) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid clinic email"
        });
      }

      const normalizedEmail = email.toLowerCase().trim();

      const existingClinic = await Clinic.findOne({
        email: normalizedEmail,
        clinicId: { $ne: req.user.clinicId }
      });

      if (existingClinic) {
        return res.status(409).json({
          success: false,
          message: "Email already belongs to another clinic"
        });
      }

      updateData.email = normalizedEmail;
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || phone.trim().length < 5) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid clinic phone number"
        });
      }

      updateData.phone = phone.trim();
    }

    if (address !== undefined) {
      if (typeof address !== "string" || address.trim().length < 5) {
        return res.status(400).json({
          success: false,
          message: "Clinic address must contain at least 5 characters"
        });
      }

      updateData.address = address.trim();
    }

    if (clinicType !== undefined) {
      if (!["clinic", "hospital"].includes(clinicType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid clinic type"
        });
      }

      updateData.clinicType = clinicType;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid clinic information provided"
      });
    }

    const clinic = await Clinic.findOneAndUpdate(
      { clinicId: req.user.clinicId },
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
    console.error("Update Clinic Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


module.exports = {
  getClinicById,
  updateClinic
};
