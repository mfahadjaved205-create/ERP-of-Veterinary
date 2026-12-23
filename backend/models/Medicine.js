
const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    medicineId: {
      type: Number,
      unique: true
    },

    medicineName: {
      type: String,
      required: true,
      trim: true
    },

    category: {
      type: String,
      trim: true,
      default: "General"
    },

    manufacturer: {
      type: String,
      trim: true,
      default: ""
    },

    description: {
      type: String,
      default: ""
    },

    unit: {
      type: String,
      trim: true,
      default: "Piece"
    },

    purchasePrice: {
      type: Number,
      default: 0,
      min: 0
    },

    sellingPrice: {
      type: Number,
      default: 0,
      min: 0
    },

    stockQuantity: {
      type: Number,
      default: 0,
      min: 0
    },

    minimumStock: {
      type: Number,
      default: 5,
      min: 0
    },

    expiryDate: {
      type: Date
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Medicine", medicineSchema);
