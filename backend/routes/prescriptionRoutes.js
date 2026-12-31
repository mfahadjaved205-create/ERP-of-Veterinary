const express = require("express");
const router = express.Router();

const {
  createPrescription,
  getAllPrescriptions,
  getPrescriptionById,
  updatePrescription,
  deletePrescription
} = require("../controllers/prescriptionController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createPrescriptionSchema,
  updatePrescriptionSchema
} = require("../validators/prescriptionValidator");

router.get("/", protect, getAllPrescriptions);

router.post(
  "/",
  protect,
  validate(createPrescriptionSchema),
  createPrescription
);

router.put(
  "/:id",
  protect,
  validate(updatePrescriptionSchema),
  updatePrescription
);

router.get("/:id", protect, getPrescriptionById);

router.delete("/:id", protect, deletePrescription);

module.exports = router;