const express = require("express");
const router = express.Router();

const {
  createAppointment,
  createSmartAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

const {
  createAppointmentSchema,
  smartCreateAppointmentSchema,
  updateAppointmentSchema
} = require("../validators/appointmentValidator");

router.get("/", protect, getAllAppointments);

router.post(
  "/",
  protect,
  validate(createAppointmentSchema),
  createAppointment
);
router.post(
  "/smart",
  protect,
  validate(smartCreateAppointmentSchema),
  createSmartAppointment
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