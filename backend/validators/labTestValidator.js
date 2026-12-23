
const { z } = require("zod");

// CREATE LAB TEST VALIDATION
const createLabTestSchema = z.object({
  body: z.object({
    owner: z.coerce
      .number()
      .int()
      .positive("Valid owner ID is required"),

    animal: z.coerce
      .number()
      .int()
      .positive("Valid animal ID is required"),

    veterinarian: z.string()
      .trim()
      .min(2, "Veterinarian name is required"),

    testName: z.string()
      .trim()
      .min(2, "Test name is required"),

    testDate: z.string()
      .min(1, "Test date is required"),

    sampleType: z.string()
      .trim()
      .min(2, "Sample type is required"),

    result: z.string().optional(),

    normalRange: z.string().optional(),

    unit: z.string().optional(),

    status: z.enum([
      "Pending",
      "In Progress",
      "Completed",
      "Cancelled"
    ]).optional(),

    notes: z.string().optional()
  })
});

// UPDATE LAB TEST VALIDATION
const updateLabTestSchema = z.object({
  body: z.object({
    veterinarian: z.string()
      .trim()
      .min(2, "Veterinarian name is required")
      .optional(),

    testName: z.string()
      .trim()
      .min(2, "Test name is required")
      .optional(),

    testDate: z.string().optional(),

    sampleType: z.string()
      .trim()
      .min(2, "Sample type is required")
      .optional(),

    result: z.string().optional(),

    normalRange: z.string().optional(),

    unit: z.string().optional(),

    status: z.enum([
      "Pending",
      "In Progress",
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
  createLabTestSchema,
  updateLabTestSchema
};
