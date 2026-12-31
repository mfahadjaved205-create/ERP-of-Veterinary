
const Owner = require("../models/Owner");
const Animal = require("../models/Animal");
const Appointment = require("../models/Appointment");
const Visit = require("../models/Visit");
const Prescription = require("../models/Prescription");
const Staff = require("../models/Staff");

const getDashboardStats = async (req, res) => {
  try {
    const clinicId = req.user.clinicId;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const [
      totalOwners,
      totalAnimals,
      totalAppointments,
      todayAppointments,
      scheduledAppointments,
      completedAppointments,
      totalVisits,
      totalPrescriptions,
      totalStaff,
      activeStaff,
      recentAppointments,
      recentVisits,
      recentPrescriptions
    ] = await Promise.all([
      Owner.countDocuments(),

      Animal.countDocuments(),

      Appointment.countDocuments(),

      Appointment.countDocuments({
        appointmentDate: {
          $gte: todayStart,
          $lt: todayEnd
        }
      }),

      Appointment.countDocuments({
        status: "Scheduled"
      }),

      Appointment.countDocuments({
        status: "Completed"
      }),

      Visit.countDocuments(),

      Prescription.countDocuments(),

      Staff.countDocuments({ clinicId }),

      Staff.countDocuments({
        clinicId,
        status: "active"
      }),

      Appointment.find()
        .populate("owner", "ownerId name phone")
        .populate("animal", "animalId name species")
        .sort({ appointmentDate: -1 })
        .limit(5)
        .lean(),

      Visit.find()
        .populate("owner", "ownerId name")
        .populate("animal", "animalId name species")
        .sort({ visitDate: -1 })
        .limit(5)
        .lean(),

      Prescription.find()
        .populate("owner", "ownerId name")
        .populate("animal", "animalId name species")
        .sort({ prescriptionDate: -1 })
        .limit(5)
        .lean()
    ]);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",

      data: {
        totalOwners,
        totalAnimals,
        totalAppointments,
        todayAppointments,
        scheduledAppointments,
        completedAppointments,
        totalVisits,
        totalPrescriptions,
        totalStaff,
        activeStaff,
        recentAppointments,
        recentVisits,
        recentPrescriptions
      }
    });

  } catch (error) {
    console.error("Dashboard Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats
};
