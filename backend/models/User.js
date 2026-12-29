
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "User name is required"],
      trim: true
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false
    },

    phone: {
      type: String,
      trim: true
    },

      refreshTokenHash: {
      type: String,
      default: null,
      select: false
    },

    // Clinic linked to this user
    clinicId: {
      type: Number,
      ref: "Clinic",
      required: true
    },

    // Employee job role
    role: {
      type: String,
      
      enum: [
        "admin",
        "veterinarian",
        "receptionist",
        "staff",
        "lab_technician",
        "pharmacist",
        "assistant",
        "accountant",
        "security_guard",
        "cleaner",
        "office_boy",
        "driver",
        "cook",
        "store_keeper",
        "other"
      ],

      default: "staff"
    },

    // Employee department
    department: {
      type: String,
      trim: true,
      default: "Administration"
    },

    // Employee joining date
    joiningDate: {
      type: Date
    },

    // Monthly salary in clinic currency (PKR by default)
    salary: {
      type: Number,
      min: 0,
      default: 0
    },

    // Employment status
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

module.exports = mongoose.model("User", userSchema);
