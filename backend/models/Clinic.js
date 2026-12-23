
const mongoose = require("mongoose");

const clinicSchema = new mongoose.Schema({
  clinicId: {
    type: Number,
    required: true,
    unique: true
  },

  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },

  phone: {
    type: String,
    required: true
  },

  address: {
    type: String,
    required: true
  },

  clinicType: {
    type: String,
    enum: ["clinic", "hospital"],
    default: "clinic"
  },

  timezone: {
    type: String,
    default: "Asia/Karachi"
  },

  currency: {
    type: String,
    default: "PKR"
  },

  status: {
    type: String,
    enum: ["active", "inactive", "suspended"],
    default: "active"
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Clinic", clinicSchema);
