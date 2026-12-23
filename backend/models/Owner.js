
const mongoose = require("mongoose");

const ownerSchema = new mongoose.Schema(
  {
    ownerId: {
      type: Number,
      required: true,
      unique: true
    },

    name: {
      type: String,
      required: [true, "Owner name is required"],
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: ""
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true
    },

    alternatePhone: {
      type: String,
      trim: true,
      default: ""
    },

    address: {
      type: String,
      trim: true,
      default: ""
    },

    city: {
      type: String,
      trim: true,
      default: ""
    },

    notes: {
      type: String,
      trim: true,
      default: ""
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Owner", ownerSchema);
