
const { z } = require("zod");

// Invoice item validation
const invoiceItemSchema = z.object({
  description: z.string()
    .trim()
    .min(1, "Item description is required"),

  category: z.enum([
    "Consultation",
    "Medicine",
    "Laboratory",
    "Treatment",
    "Other"
  ]).optional(),

  quantity: z.coerce.number()
    .int("Quantity must be a whole number")
    .positive("Quantity must be greater than 0"),

  unitPrice: z.coerce.number()
    .min(0, "Unit price cannot be negative")
});

// Create Invoice Validation
const createInvoiceSchema = z.object({
  body: z.object({
    owner: z.coerce.number()
      .int()
      .positive("Valid owner ID is required"),

    animal: z.coerce.number()
      .int()
      .positive("Valid animal ID is required"),

    visit: z.coerce.number()
      .int()
      .positive()
      .optional(),

    invoiceDate: z.string().optional(),

    items: z.array(invoiceItemSchema)
      .min(1, "At least one invoice item is required"),

    discount: z.coerce.number()
      .min(0, "Discount cannot be negative")
      .optional(),

    tax: z.coerce.number()
      .min(0, "Tax cannot be negative")
      .optional(),

    amountPaid: z.coerce.number()
      .min(0, "Amount paid cannot be negative")
      .optional(),

    paymentMethod: z.enum([
      "Cash",
      "Card",
      "Bank Transfer",
      "JazzCash",
      "Easypaisa",
      "Other"
    ]).optional(),

    notes: z.string().trim().optional()
  })
});

// Update Invoice Validation
const updateInvoiceSchema = z.object({
  body: z.object({
    invoiceDate: z.string().optional(),

    items: z.array(invoiceItemSchema)
      .min(1, "At least one invoice item is required")
      .optional(),

    discount: z.coerce.number()
      .min(0, "Discount cannot be negative")
      .optional(),

    tax: z.coerce.number()
      .min(0, "Tax cannot be negative")
      .optional(),

    amountPaid: z.coerce.number()
      .min(0, "Amount paid cannot be negative")
      .optional(),

    paymentMethod: z.enum([
      "Cash",
      "Card",
      "Bank Transfer",
      "JazzCash",
      "Easypaisa",
      "Other"
    ]).optional(),

    notes: z.string().trim().optional()
  }).refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field is required for update"
    }
  )
});

module.exports = {
  createInvoiceSchema,
  updateInvoiceSchema
};
