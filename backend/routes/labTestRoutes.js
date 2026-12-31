
const express = require("express");
const router = express.Router();

const {
  createLabTest,
  getAllLabTests,
  getLabTestById,
  updateLabTest,
  deleteLabTest
} = require("../controllers/labTestController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createLabTestSchema,
  updateLabTestSchema
} = require("../validators/labTestValidator");

// Get all lab tests
router.get("/", protect, getAllLabTests);

// Create lab test
router.post(
  "/",
  protect,
  validate(createLabTestSchema),
  createLabTest
);

// Get single lab test
router.get("/:id", protect, getLabTestById);

// Update lab test
router.put(
  "/:id",
  protect,
  validate(updateLabTestSchema),
  updateLabTest
);

// Delete lab test
router.delete("/:id", protect, deleteLabTest);

module.exports = router;
