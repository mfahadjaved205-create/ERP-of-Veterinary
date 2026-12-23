const { z } = require("zod");

const createAppointmentSchema = z.object({
  body: z.object({
    owner: z.coerce.number()
      .int()
      .positive("Valid owner ID is required"),

    animal: z.coerce.number()
      .int()
      .positive("Valid animal ID is required"),

    veterinarian: z.string()
      .trim()
      .min(2, "Veterinarian name is required"),

    appointmentDate: z.string()
      .min(1, "Appointment date is required"),

    reason: z.string()
      .trim()
      .min(2, "Appointment reason is required"),

    status: z.enum([
      "Scheduled",
      "Completed",
      "Cancelled"
    ]).optional(),

    notes: z.string().optional()
  })
});
const updateAppointmentSchema = z.object({
  body: z.object({
    veterinarian: z.string()
      .trim()
      .min(2, "Veterinarian name is required")
      .optional(),

    appointmentDate: z.string()
      .min(1, "Appointment date is required")
      .optional(),

    reason: z.string()
      .trim()
      .min(2, "Appointment reason is required")
      .optional(),

    status: z.enum([
      "Scheduled",
      "Completed",
      "Cancelled"
    ]).optional(),

    notes: z.string().optional()
  }).refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  )
});
module.exports = {
  createAppointmentSchema,
  updateAppointmentSchema
};