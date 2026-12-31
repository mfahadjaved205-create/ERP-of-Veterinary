
const { z } = require("zod");

const createOwnerSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(2, "Owner name must be at least 2 characters"),

        phone: z.string()
            .trim()
            .min(7, "Phone number must be at least 7 characters")
            .max(20, "Phone number is too long"),

        email: z.string()
            .trim()
            .email("Invalid email address")
            .optional()
            .or(z.literal("")),

        alternatePhone: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        notes: z.string().optional()
    })
});
const updateOwnerSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(2, "Owner name must be at least 2 characters")
            .optional(),

        phone: z.string()
            .trim()
            .min(7, "Phone number must be at least 7 characters")
            .max(20, "Phone number is too long")
            .optional(),

        email: z.string()
            .trim()
            .email("Invalid email address")
            .optional()
            .or(z.literal("")),

        alternatePhone: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        notes: z.string().optional(),

        status: z.enum(["active", "inactive"]).optional()
    }).refine(
        (data) => Object.keys(data).length > 0,
        "At least one field is required"
    )
});

module.exports = {
    createOwnerSchema,
    updateOwnerSchema
};
