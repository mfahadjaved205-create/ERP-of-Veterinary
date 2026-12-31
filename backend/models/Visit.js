const mongoose = require("mongoose");

const visitSchema = new mongoose.Schema(
  {
    visitId: {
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

    veterinarian: {
      type: String,
      trim: true,
      default: ""
    },

    visitDate: {
      type: Date,
      default: Date.now
    },

    symptoms: {
      type: String,
      required: true,
      trim: true
    },

    diagnosis: {
      type: String,
      required: true,
      trim: true
    },

    treatment: {
      type: String,
      required: true,
      trim: true
    },

    temperature: {
      type: Number,
      default: 0
    },

    weight: {
      type: Number,
      default: 0
    },

    notes: {
      type: String,
      default: ""
    },

    followUpDate: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Visit", visitSchema);