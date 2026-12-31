
const express = require("express");
const router = express.Router();

const {
  getClinicById,
  updateClinic
} = require("../controllers/clinicController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// All clinic routes require owner authentication
router.use(protect);

// Owner can view their own clinic
router.get(
  "/:id",
  authorizeRoles("admin"),
  getClinicById
);

// Owner can update their own clinic
router.put(
  "/:id",
  authorizeRoles("admin"),
  updateClinic
);

module.exports = router;
