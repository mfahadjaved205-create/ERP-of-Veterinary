
const Owner = require("../models/Owner");
const Animal = require("../models/Animal");
const Appointment = require("../models/Appointment");
const Visit = require("../models/Visit");
const Invoice = require("../models/Invoice");
const Medicine = require("../models/Medicine");
const Purchase = require("../models/Purchase");

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalOwners,
      totalAnimals,
      totalAppointments,
      totalVisits,
      totalInvoices,
      totalMedicines,
      totalPurchases,
      lowStockMedicines,
      pendingAppointments,
      completedAppointments,
      unpaidInvoices,
      revenueResult,
      recentAppointments,
      recentInvoices
    ] = await Promise.all([
      Owner.countDocuments(),
      Animal.countDocuments(),
      Appointment.countDocuments(),
      Visit.countDocuments(),
      Invoice.countDocuments(),
      Medicine.countDocuments(),
      Purchase.countDocuments(),

      Medicine.countDocuments({
        $expr: {
          $lte: ["$stockQuantity", "$minimumStock"]
        },
        status: "Active"
      }),

      Appointment.countDocuments({
        status: "Scheduled"
      }),

      Appointment.countDocuments({
        status: "Completed"
      }),

      Invoice.countDocuments({
        paymentStatus: {
          $in: ["Unpaid", "Partially Paid"]
        }
      }),

      Invoice.aggregate([
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$amountPaid" },
            totalBilled: { $sum: "$totalAmount" }
          }
        }
      ]),

      Appointment.find()
        .populate("owner", "ownerId name phone")
        .populate("animal", "animalId name species")
        .sort({ appointmentDate: -1 })
        .limit(5),

      Invoice.find()
        .populate("owner", "ownerId name phone")
        .populate("animal", "animalId name species")
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    const revenue = revenueResult[0] || {
      totalRevenue: 0,
      totalBilled: 0
    };

    res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",

      data: {
        totalOwners,
        totalAnimals,
        totalAppointments,
        totalVisits,
        totalInvoices,
        totalMedicines,
        totalPurchases,
        lowStockMedicines,
        pendingAppointments,
        completedAppointments,
        unpaidInvoices,

        totalRevenue: revenue.totalRevenue,
        totalBilled: revenue.totalBilled,
        pendingAmount:
          revenue.totalBilled - revenue.totalRevenue,

        recentAppointments,
        recentInvoices
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
      error: error.message
    });
  }
};

module.exports = {
  getDashboardStats
};
