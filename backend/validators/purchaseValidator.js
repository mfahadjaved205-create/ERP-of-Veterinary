
const { z } = require("zod");

// CREATE PURCHASE VALIDATION
const createPurchaseSchema = z.object({
  body: z.object({
    supplierName: z.string()
      .trim()
      .min(2, "Supplier name is required"),

    supplierPhone: z.string().optional(),

    supplierAddress: z.string().optional(),

    invoiceNumber: z.string().optional(),

    purchaseDate: z.string().optional(),

    items: z.array(
      z.object({
        medicine: z.string()
          .min(1, "Medicine ID is required"),

        quantity: z.coerce
          .number()
          .int()
          .min(1, "Quantity must be at least 1"),

        purchasePrice: z.coerce
          .number()
          .min(0, "Purchase price cannot be negative")
      })
    ).min(1, "At least one purchase item is required"),

    amountPaid: z.coerce
      .number()
      .min(0, "Amount paid cannot be negative")
      .optional(),

    notes: z.string().optional()
  })
});

// UPDATE PURCHASE VALIDATION
const updatePurchaseSchema = z.object({
  body: z.object({
    supplierName: z.string()
      .trim()
      .min(2, "Supplier name is required")
      .optional(),

    supplierPhone: z.string().optional(),

    supplierAddress: z.string().optional(),

    invoiceNumber: z.string().optional(),

    purchaseDate: z.string().optional(),

    items: z.array(
      z.object({
        medicine: z.string()
          .min(1, "Medicine ID is required"),

        quantity: z.coerce
          .number()
          .int()
          .min(1, "Quantity must be at least 1"),

        purchasePrice: z.coerce
          .number()
          .min(0, "Purchase price cannot be negative")
      })
    ).min(1, "At least one purchase item is required").optional(),

    amountPaid: z.coerce
      .number()
      .min(0, "Amount paid cannot be negative")
      .optional(),

    notes: z.string().optional()
  }).refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  )
});

module.exports = {
  createPurchaseSchema,
  updatePurchaseSchema
};
