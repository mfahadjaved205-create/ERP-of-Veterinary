
const Invoice = require("../models/Invoice");
const Appointment = require("../models/Appointment");
const Medicine = require("../models/Medicine");
const Purchase = require("../models/Purchase");

// Revenue Report
const getRevenueReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {};

    if (startDate || endDate) {
      filter.invoiceDate = {};

      if (startDate) {
        filter.invoiceDate.$gte = new Date(startDate);
      }

      if (endDate) {
        const lastDate = new Date(endDate);
        lastDate.setHours(23, 59, 59, 999);
        filter.invoiceDate.$lte = lastDate;
      }
    }

    const report = await Invoice.aggregate([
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
    ]);

    res.status(200).json({
      success: true,
      data: report[0] || {
        totalInvoices: 0,
        totalBilled: 0,
        totalReceived: 0,
        totalDiscount: 0,
        totalTax: 0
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
    const report = await Appointment.aggregate([
      {
        $group: {
          _id: "$status",
          total: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: report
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

    res.status(200).json({
      success: true,
      count: medicines.length,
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
    const report = await Purchase.aggregate([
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
  getStockReport,
  getPurchaseReport,
  getOutstandingReport
};
