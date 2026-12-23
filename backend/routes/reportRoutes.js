
const express = require("express");
const router = express.Router();

const {
  getRevenueReport,
  getAppointmentReport,
  getStockReport,
  getPurchaseReport,
  getOutstandingReport
} = require("../controllers/reportController");

const { protect } = require("../middleware/authMiddleware");

router.get("/revenue", protect, getRevenueReport);

router.get("/appointments", protect, getAppointmentReport);

router.get("/stock", protect, getStockReport);

router.get("/purchases", protect, getPurchaseReport);

router.get("/outstanding", protect, getOutstandingReport);

module.exports = router;
