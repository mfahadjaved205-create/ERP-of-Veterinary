
const mongoose = require("mongoose");

const purchaseSchema = new mongoose.Schema(
  {
    purchaseId: {
      type: Number,
      unique: true
    },

    supplierName: {
      type: String,
      required: true,
      trim: true
    },

    supplierPhone: {
      type: String,
      default: "",
      trim: true
    },

    supplierAddress: {
      type: String,
      default: "",
      trim: true
    },

    invoiceNumber: {
      type: String,
      default: "",
      trim: true
    },

    purchaseDate: {
      type: Date,
      default: Date.now
    },

    items: [
      {
        medicine: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Medicine",
          required: true
        },

        quantity: {
          type: Number,
          required: true,
          min: 1
        },

        purchasePrice: {
          type: Number,
          required: true,
          min: 0
        },

        totalPrice: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],

    totalAmount: {
      type: Number,
      default: 0,
      min: 0
    },

    amountPaid: {
      type: Number,
      default: 0,
      min: 0
    },

    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Partially Paid", "Paid"],
      default: "Unpaid"
    },

    notes: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Purchase", purchaseSchema);
