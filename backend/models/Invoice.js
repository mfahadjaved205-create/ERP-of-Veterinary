
const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    invoiceId: {
      type: Number,
      unique: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true
    },

    animal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Animal",
      required: true
    },

    visit: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Visit",
      default: null
    },

    invoiceDate: {
      type: Date,
      default: Date.now
    },

    items: [
      {
        description: {
          type: String,
          required: true,
          trim: true
        },

        category: {
          type: String,
          enum: [
            "Consultation",
            "Medicine",
            "Laboratory",
            "Treatment",
            "Other"
          ],
          default: "Other"
        },

        quantity: {
          type: Number,
          required: true,
          min: 1
        },

        unitPrice: {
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

    subtotal: {
      type: Number,
      default: 0,
      min: 0
    },

    discount: {
      type: Number,
      default: 0,
      min: 0
    },

    tax: {
      type: Number,
      default: 0,
      min: 0
    },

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

    paymentMethod: {
      type: String,
      enum: [
        "Cash",
        "Card",
        "Bank Transfer",
        "JazzCash",
        "Easypaisa",
        "Other"
      ],
      default: "Cash"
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

module.exports = mongoose.model("Invoice", invoiceSchema);
