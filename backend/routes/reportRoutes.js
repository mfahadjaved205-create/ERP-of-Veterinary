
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
const validate = require("../middleware/validateMiddleware");

const {
  revenueReportSchema
} = require("../validators/reportValidator");

router.get(
  "/revenue",
  protect,
  validate(revenueReportSchema),
  getRevenueReport
);

router.get("/appointments", protect, getAppointmentReport);

router.get("/stock", protect, getStockReport);

router.get("/purchases", protect, getPurchaseReport);

router.get("/outstanding", protect, getOutstandingReport);

module.exports = router;
