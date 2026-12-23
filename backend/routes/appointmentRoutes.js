const express = require("express");
const router = express.Router();

const {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createAppointmentSchema,
  updateAppointmentSchema
} = require("../validators/appointmentValidator");

router.get("/", protect, getAllAppointments);

router.post(
  "/",
  protect,
  validate(createAppointmentSchema),
  createAppointment
);

router.put(
  "/:id",
  protect,
  validate(updateAppointmentSchema),
  updateAppointment
);

router.get("/:id", protect, getAppointmentById);

router.delete("/:id", protect, deleteAppointment);

module.exports = router;