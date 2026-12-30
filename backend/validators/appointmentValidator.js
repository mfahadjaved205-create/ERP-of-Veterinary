
const { z } = require("zod");

const createAppointmentSchema = z.object({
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

    appointmentDate: z.string()
      .min(1, "Appointment date is required"),

    reason: z.string()
      .trim()
      .min(2, "Appointment reason is required"),

    status: z.enum([
      "Scheduled",
      "Completed",
      "Cancelled"
    ]).optional(),

    notes: z.string().optional()
  })
});

const smartCreateAppointmentSchema = z.object({
  body: z.object({
    ownerMode: z.enum(["existing", "new"]),

    owner: z.object({
      ownerId: z.coerce.number().int().positive().optional(),
      name: z.string().trim().optional(),
      phone: z.string().trim().optional(),
      alternatePhone: z.string().trim().optional(),
      address: z.string().trim().optional(),
      city: z.string().trim().optional()
    }),

    animalMode: z.enum(["existing", "new"]),

    animal: z.object({
      animalId: z.coerce.number().int().positive().optional(),
      name: z.string().trim().optional(),
      species: z.string().trim().optional(),
      breed: z.string().trim().optional(),
      gender: z.enum(["Male", "Female"]).optional(),
      dateOfBirth: z.string().optional(),
      color: z.string().trim().optional(),
      weight: z.coerce.number().min(0).optional()
    }),

    veterinarian: z.string().trim()
      .min(2, "Veterinarian name is required"),

    appointmentDate: z.string()
      .min(1, "Appointment date is required"),

    reason: z.string().trim()
      .min(2, "Appointment reason is required"),

    notes: z.string().optional()
  }).superRefine((data, ctx) => {
    if (data.ownerMode === "existing" && !data.owner.ownerId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["owner", "ownerId"],
        message: "Please select an existing owner"
      });
    }

    if (data.ownerMode === "new") {
      if (!data.owner.name || data.owner.name.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["owner", "name"],
          message: "Owner name is required"
        });
      }

      if (!data.owner.phone || data.owner.phone.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["owner", "phone"],
          message: "Valid phone number is required"
        });
      }
    }

    if (data.animalMode === "existing" && !data.animal.animalId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["animal", "animalId"],
        message: "Please select an existing animal"
      });
    }

    if (data.animalMode === "new") {
      if (!data.animal.name || data.animal.name.length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["animal", "name"],
          message: "Animal name is required"
        });
      }

      if (!data.animal.species) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["animal", "species"],
          message: "Animal species is required"
        });
      }

      if (!data.animal.gender) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["animal", "gender"],
          message: "Animal gender is required"
        });
      }
    }
  })
});

const updateAppointmentSchema = z.object({
  body: z.object({
    veterinarian: z.string()
      .trim()
      .min(2, "Veterinarian name is required")
      .optional(),

    appointmentDate: z.string()
      .min(1, "Appointment date is required")
      .optional(),

    reason: z.string()
      .trim()
      .min(2, "Appointment reason is required")
      .optional(),

    status: z.enum([
      "Scheduled",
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
  createAppointmentSchema,
  smartCreateAppointmentSchema,
  updateAppointmentSchema
};
