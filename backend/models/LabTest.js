
const mongoose = require("mongoose");

const labTestSchema = new mongoose.Schema(
  {
    labTestId: {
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

    testName: {
      type: String,
      required: true,
      trim: true
    },

    testDate: {
      type: Date,
      default: Date.now
    },

    sampleType: {
      type: String,
      trim: true,
      default: ""
    },

    result: {
      type: String,
      default: ""
    },

    normalRange: {
      type: String,
      default: ""
    },

    unit: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed", "Cancelled"],
      default: "Pending"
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

module.exports = mongoose.model("LabTest", labTestSchema);
