
const Clinic = require("../models/Clinic");

// Get Logged-in Owner's Own Clinic
const getClinicById = async (req, res) => {
  try {
    const clinicId = Number(req.params.id);

    if (!Number.isInteger(clinicId) || clinicId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clinic ID"
      });
    }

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
      clinicType,
      workingHours,
      systemPreferences
    } = req.body;

    const updateData = {};

    // Clinic Name
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: "Clinic name must contain at least 2 characters"
        });
      }

      updateData.name = name.trim();
    }

    // Clinic Email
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

    // Clinic Phone
    if (phone !== undefined) {
      if (typeof phone !== "string" || phone.trim().length < 5) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid clinic phone number"
        });
      }

      updateData.phone = phone.trim();
    }

    // Clinic Address
    if (address !== undefined) {
      if (typeof address !== "string" || address.trim().length < 5) {
        return res.status(400).json({
          success: false,
          message: "Clinic address must contain at least 5 characters"
        });
      }

      updateData.address = address.trim();
    }

    // Clinic Type
    if (clinicType !== undefined) {
      if (!["clinic", "hospital"].includes(clinicType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid clinic type"
        });
      }

      updateData.clinicType = clinicType;
    }

    // Working Hours
    if (workingHours !== undefined) {
      if (!Array.isArray(workingHours) || workingHours.length !== 7) {
        return res.status(400).json({
          success: false,
          message: "Working hours must contain all 7 days"
        });
      }

      const validDays = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
      ];

      const isValid = workingHours.every((item) => {
        return (
          item &&
          validDays.includes(item.day) &&
          typeof item.open === "string" &&
          typeof item.close === "string" &&
          typeof item.off === "boolean" &&
          (item.off || item.open < item.close)
        );
      });

      const hasAllDays = validDays.every((day) =>
        workingHours.some((item) => item.day === day)
      );

      if (!isValid || !hasAllDays) {
        return res.status(400).json({
          success: false,
          message: "Invalid working hours information"
        });
      }

      updateData.workingHours = workingHours;
    }

    // System Preferences
    if (systemPreferences !== undefined) {
      const validDateFormats = [
        "DD/MM/YYYY",
        "MM/DD/YYYY",
        "YYYY-MM-DD"
      ];

      if (
        !systemPreferences ||
        typeof systemPreferences !== "object" ||
        Array.isArray(systemPreferences) ||
        !validDateFormats.includes(systemPreferences.dateFormat) ||
        typeof systemPreferences.emailNotifications !== "boolean" ||
        typeof systemPreferences.appointmentReminders !== "boolean" ||
        typeof systemPreferences.lowStockAlerts !== "boolean"
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid system preferences information"
        });
      }

      updateData.systemPreferences = {
        dateFormat: systemPreferences.dateFormat,
        emailNotifications: systemPreferences.emailNotifications,
        appointmentReminders: systemPreferences.appointmentReminders,
        lowStockAlerts: systemPreferences.lowStockAlerts
      };
    }

    // Check Empty Update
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
      message: "Clinic settings updated successfully",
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
