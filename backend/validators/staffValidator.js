
const { z } = require("zod");

// CREATE STAFF VALIDATION
const createStaffSchema = z.object({
  body: z.object({
    name: z.string()
      .trim()
      .min(2, "Staff name is required"),

    email: z.string()
      .trim()
      .email("Valid email address is required")
      .toLowerCase(),

    password: z.string()
      .min(8, "Password must be at least 8 characters"),

    phone: z.string()
      .trim()
      .min(10, "Valid phone number is required")
      .optional(),

    role: z.enum([
      "veterinarian",
      "receptionist",
      "staff"
    ]).optional()
  })
});

// UPDATE STAFF VALIDATION
const updateStaffSchema = z.object({
  body: z.object({
    name: z.string()
      .trim()
      .min(2, "Staff name is required")
      .optional(),

    phone: z.string()
      .trim()
      .min(10, "Valid phone number is required")
      .optional(),

    role: z.enum([
      "admin",
      "veterinarian",
      "receptionist",
      "staff"
    ]).optional(),

    status: z.enum([
      "active",
      "inactive",
      "suspended"
    ]).optional()

  }).refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  )
});

module.exports = {
  createStaffSchema,
  updateStaffSchema
};
