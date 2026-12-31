const { z } = require("zod");

const createVisitSchema = z.object({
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

    visitDate: z.string()
      .min(1, "Visit date is required"),

    symptoms: z.string()
      .trim()
      .min(2, "Symptoms are required"),

    diagnosis: z.string().optional(),
    treatment: z.string().optional(),

    temperature: z.coerce.number()
      .min(0, "Temperature cannot be negative")
      .optional(),

    weight: z.coerce.number()
      .min(0, "Weight cannot be negative")
      .optional(),

    notes: z.string().optional(),
    followUpDate: z.string().optional()
  })
});
const updateVisitSchema = z.object({
  body: z.object({
    veterinarian: z.string()
      .trim()
      .min(2, "Veterinarian name is required")
      .optional(),

    visitDate: z.string().optional(),

    symptoms: z.string()
      .trim()
      .min(2, "Symptoms are required")
      .optional(),

    diagnosis: z.string().optional(),
    treatment: z.string().optional(),

    temperature: z.coerce.number()
      .min(0, "Temperature cannot be negative")
      .optional(),

    weight: z.coerce.number()
      .min(0, "Weight cannot be negative")
      .optional(),

    notes: z.string().optional(),
    followUpDate: z.string().optional()
  }).refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  )
});

module.exports = {
  createVisitSchema,
  updateVisitSchema
};