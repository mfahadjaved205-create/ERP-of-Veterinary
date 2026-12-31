
const express = require("express");
const router = express.Router();

const {
  createStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  deleteStaff
} = require("../controllers/staffController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createStaffSchema,
  updateStaffSchema
} = require("../validators/staffValidator");

// Get all staff
router.get(
  "/",
  protect,
  authorizeRoles("admin"),
  getAllStaff
);

// Create staff
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  validate(createStaffSchema),
  createStaff
);

// Get single staff
router.get(
  "/:id",
  protect,
  authorizeRoles("admin"),
  getStaffById
);

// Update staff
router.put(
  "/:id",
  protect,
  authorizeRoles("admin"),
  validate(updateStaffSchema),
  updateStaff
);

// Delete staff
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteStaff
);

module.exports = router;
