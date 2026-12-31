
const express = require("express");
const router = express.Router();

const {
  createMedicine,
  getAllMedicines,
  getMedicineById,
  updateMedicine,
  deleteMedicine
} = require("../controllers/medicineController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createMedicineSchema,
  updateMedicineSchema
} = require("../validators/medicineValidator");

// Get all medicines
router.get("/", protect, getAllMedicines);

// Create medicine
router.post(
  "/",
  protect,
  validate(createMedicineSchema),
  createMedicine
);

// Get single medicine
router.get("/:id", protect, getMedicineById);

// Update medicine
router.put(
  "/:id",
  protect,
  validate(updateMedicineSchema),
  updateMedicine
);

// Delete medicine
router.delete("/:id", protect, deleteMedicine);

module.exports = router;
