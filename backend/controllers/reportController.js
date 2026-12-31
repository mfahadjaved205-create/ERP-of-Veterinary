
const Invoice = require("../models/Invoice");
const Appointment = require("../models/Appointment");
const Animal = require("../models/Animal");
const Medicine = require("../models/Medicine");
const Purchase = require("../models/Purchase");
const LabTest = require("../models/LabTest");

// Common date filter
const getDateFilter = (field, startDate, endDate) => {
  const filter = {};

  if (startDate || endDate) {
    filter[field] = {};

    if (startDate) {
      filter[field].$gte = new Date(`${startDate}T00:00:00.000Z`);
    }

    if (endDate) {
      filter[field].$lte = new Date(`${endDate}T23:59:59.999Z`);
    }
  }

  return filter;
};

// Revenue Report
const getRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = getDateFilter("invoiceDate", startDate, endDate);

    const [summary, monthly] = await Promise.all([
      Invoice.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalInvoices: { $sum: 1 },
            totalBilled: { $sum: "$totalAmount" },
            totalReceived: { $sum: "$amountPaid" },
            totalDiscount: { $sum: "$discount" },
            totalTax: { $sum: "$tax" }
          }
        }
      ]),
      Invoice.aggregate([
        { $match: filter },
        {
          $group: {
            _id: {
              year: { $year: "$invoiceDate" },
              month: { $month: "$invoiceDate" }
            },
            totalBilled: { $sum: "$totalAmount" },
            totalReceived: { $sum: "$amountPaid" },
            totalInvoices: { $sum: 1 }
          }
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
      ])
    ]);

    res.status(200).json({
      success: true,
      data: {
        summary: summary[0] || {
          totalInvoices: 0,
          totalBilled: 0,
          totalReceived: 0,
          totalDiscount: 0,
          totalTax: 0
        },
        monthly
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Appointment Report
const getAppointmentReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = getDateFilter("appointmentDate", startDate, endDate);

    const report = await Appointment.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 }
        }
      }
    ]);

    const counts = {
      Scheduled: 0,
      Completed: 0,
      Cancelled: 0
    };

    report.forEach((item) => {
      counts[item._id] = item.total;
    });

    res.status(200).json({
      success: true,
      data: {
        total: Object.values(counts).reduce((a, b) => a + b, 0),
        ...counts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Patient Species Report
const getPatientReport = async (req, res) => {
  try {
    const report = await Animal.aggregate([
      {
        $group: {
          _id: "$species",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        total: report.reduce((sum, item) => sum + item.count, 0),
        species: report
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Laboratory Report
const getLaboratoryReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = getDateFilter("testDate", startDate, endDate);

    const report = await LabTest.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 }
        }
      }
    ]);

    const counts = {
      Pending: 0,
      "In Progress": 0,
      Completed: 0,
      Cancelled: 0
    };

    report.forEach((item) => {
      counts[item._id] = item.total;
    });

    res.status(200).json({
      success: true,
      data: {
        total: Object.values(counts).reduce((a, b) => a + b, 0),
        ...counts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Pharmacy Stock Report
const getStockReport = async (req, res) => {
  try {
    const medicines = await Medicine.find()
      .select("medicineId medicineName category stockQuantity minimumStock expiryDate status")
      .sort({ medicineName: 1 });

    const lowStock = medicines.filter(
      (item) => item.stockQuantity <= item.minimumStock
    );

    res.status(200).json({
      success: true,
      count: medicines.length,
      lowStockCount: lowStock.length,
      data: medicines
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Purchase Report
const getPurchaseReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = getDateFilter("purchaseDate", startDate, endDate);

    const report = await Purchase.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalPurchases: { $sum: 1 },
          totalPurchaseAmount: { $sum: "$totalAmount" },
          totalPaid: { $sum: "$amountPaid" }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: report[0] || {
        totalPurchases: 0,
        totalPurchaseAmount: 0,
        totalPaid: 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Outstanding Payments Report
const getOutstandingReport = async (req, res) => {
  try {
    const invoices = await Invoice.find({
      paymentStatus: {
        $in: ["Unpaid", "Partially Paid"]
      }
    })
      .populate("owner", "ownerId name phone")
      .populate("animal", "animalId name species")
      .select("invoiceId owner animal totalAmount amountPaid paymentStatus invoiceDate");

    const totalOutstanding = invoices.reduce(
      (total, invoice) =>
        total + (invoice.totalAmount - invoice.amountPaid),
      0
    );

    res.status(200).json({
      success: true,
      count: invoices.length,
      totalOutstanding,
      data: invoices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getRevenueReport,
  getAppointmentReport,
  getPatientReport,
  getLaboratoryReport,
  getStockReport,
  getPurchaseReport,
  getOutstandingReport
};
