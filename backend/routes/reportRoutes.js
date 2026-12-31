
const express = require("express");
const router = express.Router();

const {
  getRevenueReport,
  getAppointmentReport,
  getPatientReport,
  getLaboratoryReport,
  getStockReport,
  getPurchaseReport,
  getOutstandingReport
} = require("../controllers/reportController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  revenueReportSchema
} = require("../validators/reportValidator");

// Owner-only report access
router.use(protect, authorizeRoles("admin"));

// Reports
router.get(
  "/revenue",
  validate(revenueReportSchema),
  getRevenueReport
);

router.get(
  "/appointments",
  validate(revenueReportSchema),
  getAppointmentReport
);

router.get("/patients", getPatientReport);

router.get(
  "/laboratory",
  validate(revenueReportSchema),
  getLaboratoryReport
);

router.get("/stock", getStockReport);

router.get(
  "/purchases",
  validate(revenueReportSchema),
  getPurchaseReport
);

router.get("/outstanding", getOutstandingReport);

module.exports = router;
