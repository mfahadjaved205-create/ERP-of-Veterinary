
const { z } = require("zod");

// Date validation helper
const dateSchema = z.string()
  .regex(
    /^\d{4}-\d{2}-\d{2}$/,
    "Date must be in YYYY-MM-DD format"
  )
  .refine(
    (value) => {
      const date = new Date(`${value}T00:00:00.000Z`);
      return !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
    },
    "Invalid calendar date"
  );

// Revenue Report Query Validation
const revenueReportSchema = z.object({
  query: z.object({
    startDate: dateSchema.optional(),
    endDate: dateSchema.optional()
  }).refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return data.startDate <= data.endDate;
      }
      return true;
    },
    {
      message: "Start date cannot be after end date"
    }
  )
});

module.exports = {
  revenueReportSchema
};
