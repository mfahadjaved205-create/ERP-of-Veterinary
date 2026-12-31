const { z } = require("zod");

const createPrescriptionSchema = z.object({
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

    prescriptionDate: z.string().optional(),

    medicines: z.array(
      z.object({
        medicineName: z.string()
          .trim()
          .min(2, "Medicine name is required"),

        dosage: z.string()
          .min(1, "Dosage is required"),

        frequency: z.string()
          .min(1, "Frequency is required"),

        duration: z.string()
          .min(1, "Duration is required"),

        instructions: z.string().optional()
      })
    ).min(1, "At least one medicine is required"),

    notes: z.string().optional()
  })
});
const updatePrescriptionSchema = z.object({
  body: z.object({
    veterinarian: z.string()
      .trim()
      .min(2, "Veterinarian name is required")
      .optional(),

    prescriptionDate: z.string().optional(),

    medicines: z.array(
      z.object({
        medicineName: z.string()
          .trim()
          .min(2, "Medicine name is required"),

        dosage: z.string()
          .min(1, "Dosage is required"),

        frequency: z.string()
          .min(1, "Frequency is required"),

        duration: z.string()
          .min(1, "Duration is required"),

        instructions: z.string().optional()
      })
    ).min(1, "At least one medicine is required").optional(),

    notes: z.string().optional()
  }).refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  )
});

module.exports = {
  createPrescriptionSchema,
  updatePrescriptionSchema
};