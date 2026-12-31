const { z } = require("zod");

const staffStatuses = [
    "active",
    "inactive",
    "suspended",
    "on_leave"
];

const createStaffSchema = z.object({
    body: z.object({
        name: z.string().trim().min(1, "Employee name is required"),
        phone: z.string().trim().optional().default(""),
        designation: z.string().trim().optional().default("General Staff"),
        department: z.string().trim().optional().default("General Services"),
        joiningDate: z.coerce.date().nullable().optional(),
        salary: z.coerce.number().min(0, "Salary cannot be negative").optional().default(0),
        status: z.enum(staffStatuses).optional().default("active")
    })
});

const updateStaffSchema = z.object({
    body: z.object({
        name: z.string().trim().min(1).optional(),
        phone: z.string().trim().optional(),
        designation: z.string().trim().optional(),
        department: z.string().trim().optional(),
        joiningDate: z.coerce.date().nullable().optional(),
        salary: z.coerce.number().min(0).optional(),
        status: z.enum(staffStatuses).optional()
    }).refine(
        (data) => Object.keys(data).length > 0,
        { message: "At least one field is required" }
    )
});

module.exports = {
    createStaffSchema,
    updateStaffSchema
};