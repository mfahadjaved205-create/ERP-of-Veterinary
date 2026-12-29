
const { z } = require("zod");

// First Clinic Owner Registration
const ownerRegisterSchema = z.object({
  body: z.object({
    name: z.string()
      .trim()
      .min(2, "Owner name must be at least 2 characters"),

    email: z.string()
      .trim()
      .email("Please enter a valid owner email"),

    password: z.string()
      .min(8, "Password must be at least 8 characters"),

    phone: z.string()
      .trim()
      .min(5, "Please enter a valid phone number"),

    clinicName: z.string()
      .trim()
      .min(2, "Clinic name must be at least 2 characters"),

    clinicEmail: z.string()
      .trim()
      .email("Please enter a valid clinic email"),

    clinicPhone: z.string()
      .trim()
      .min(5, "Please enter a valid clinic phone number"),

    address: z.string()
      .trim()
      .min(5, "Please enter a complete clinic address"),

    clinicType: z.enum(["clinic", "hospital"]).optional()
  })
});

// Login Validation
const loginSchema = z.object({
  body: z.object({
    email: z.string()
      .trim()
      .email("Please enter a valid email address"),

    password: z.string()
      .min(1, "Password is required")
  })
});

module.exports = {
  ownerRegisterSchema,
  loginSchema
};
