
const { z } = require("zod");

// CREATE MEDICINE VALIDATION
const createMedicineSchema = z.object({
  body: z.object({
    medicineName: z.string()
      .trim()
      .min(2, "Medicine name is required"),

    category: z.string()
      .trim()
      .min(2, "Medicine category is required"),

    manufacturer: z.string().optional(),

    description: z.string().optional(),

    unit: z.string()
      .trim()
      .min(1, "Medicine unit is required"),

    purchasePrice: z.coerce
      .number()
      .min(0, "Purchase price cannot be negative"),

    sellingPrice: z.coerce
      .number()
      .min(0, "Selling price cannot be negative"),

    stockQuantity: z.coerce
      .number()
      .int()
      .min(0, "Stock quantity cannot be negative"),

    minimumStock: z.coerce
      .number()
      .int()
      .min(0, "Minimum stock cannot be negative")
      .optional(),

    expiryDate: z.string().optional(),

    status: z.enum(["Active", "Inactive"]).optional()
  })
});

// UPDATE MEDICINE VALIDATION
const updateMedicineSchema = z.object({
  body: z.object({
    medicineName: z.string()
      .trim()
      .min(2, "Medicine name is required")
      .optional(),

    category: z.string()
      .trim()
      .min(2, "Medicine category is required")
      .optional(),

    manufacturer: z.string().optional(),

    description: z.string().optional(),

    unit: z.string()
      .trim()
      .min(1, "Medicine unit is required")
      .optional(),

    purchasePrice: z.coerce
      .number()
      .min(0, "Purchase price cannot be negative")
      .optional(),

    sellingPrice: z.coerce
      .number()
      .min(0, "Selling price cannot be negative")
      .optional(),

    stockQuantity: z.coerce
      .number()
      .int()
      .min(0, "Stock quantity cannot be negative")
      .optional(),

    minimumStock: z.coerce
      .number()
      .int()
      .min(0, "Minimum stock cannot be negative")
      .optional(),

    expiryDate: z.string().optional(),

    status: z.enum(["Active", "Inactive"]).optional()
  }).refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  )
});

module.exports = {
  createMedicineSchema,
  updateMedicineSchema
};
