
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
  {
    clinicId: {
      type: Number,
      required: true,
      index: true,
    },

    expenseName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Rent",
        "Electricity",
        "Salaries",
        "Utilities",
        "Maintenance",
        "Supplies",
        "Other",
      ],
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    expenseDate: {
      type: Date,
      required: true,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

expenseSchema.index({ clinicId: 1, expenseDate: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
