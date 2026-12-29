
const { z } = require("zod");

const staffRoles = [
  "veterinarian",
  "receptionist",
  "staff",
  "lab_technician",
  "pharmacist",
  "assistant",
  "accountant",
  "security_guard",
  "cleaner",
  "office_boy",
  "driver",
  "cook",
  "store_keeper",
  "other"
];

const staffStatuses = [
  "active",
  "inactive",
  "suspended",
  "on_leave"
];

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

    role: z.enum(staffRoles).optional(),

    department: z.string()
      .trim()
      .min(2, "Department is required")
      .optional(),

    joiningDate: z.coerce.date().optional(),

    salary: z.coerce.number()
      .min(0, "Salary cannot be negative")
      .optional(),

    status: z.enum(staffStatuses).optional()

  }).strict()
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

    role: z.enum(staffRoles).optional(),

    department: z.string()
      .trim()
      .min(2, "Department is required")
      .optional(),

    joiningDate: z.coerce.date().optional(),

    salary: z.coerce.number()
      .min(0, "Salary cannot be negative")
      .optional(),

    status: z.enum(staffStatuses).optional()

  }).strict().refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  )
});

module.exports = {
  createStaffSchema,
  updateStaffSchema
};
