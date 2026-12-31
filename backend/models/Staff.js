const mongoose = require("mongoose");

const staffSchema = new mongoose.Schema(
  {

    clinicId: {
      type: Number,
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    phone: {
      type: String,
      trim: true,
      default: ""
    },

    designation: {
      type: String,
      required: true,
      trim: true,
      default: "General Staff"
    },

    department: {
      type: String,
      trim: true,
      default: "General Services"
    },

    joiningDate: {
      type: Date,
      default: null
    },

    salary: {
      type: Number,
      min: 0,
      default: 0
    },

    status: {
      type: String,
      enum: ["active", "inactive", "suspended", "on_leave"],
      default: "active"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Staff", staffSchema);