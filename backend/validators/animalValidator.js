const { z } = require("zod");

const createAnimalSchema = z.object({
  body: z.object({
    name: z.string()
      .trim()
      .min(2, "Animal name must be at least 2 characters"),

    species: z.string()
      .trim()
      .min(2, "Species is required"),

    breed: z.string().optional(),

    gender: z.enum(["Male", "Female"]),

    dateOfBirth: z.string().optional(),

    color: z.string().optional(),

    weight: z.coerce.number()
      .min(0, "Weight cannot be negative")
      .optional(),

    owner: z.coerce.number()
      .int()
      .positive("Valid owner ID is required")
  })
});
const updateAnimalSchema = z.object({
  body: z.object({
    name: z.string()
      .trim()
      .min(2, "Animal name must be at least 2 characters")
      .optional(),

    species: z.string()
      .trim()
      .min(2, "Species is required")
      .optional(),

    breed: z.string().optional(),

    gender: z.enum(["Male", "Female"]).optional(),

    dateOfBirth: z.string().optional(),

    color: z.string().optional(),

    weight: z.coerce.number()
      .min(0, "Weight cannot be negative")
      .optional()
  }).refine(
    (data) => Object.keys(data).length > 0,
    "At least one field is required"
  )
});
module.exports = {
  createAnimalSchema,
  updateAnimalSchema
};