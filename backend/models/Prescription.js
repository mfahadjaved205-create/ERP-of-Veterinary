const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
  {
    prescriptionId: {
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

    prescriptionDate: {
      type: Date,
      default: Date.now
    },

    medicines: [
      {
        medicineName: {
          type: String,
          required: true,
          trim: true
        },

        dosage: {
          type: String,
          required: true,
          trim: true
        },

        frequency: {
          type: String,
          required: true,
          trim: true
        },

        duration: {
          type: String,
          required: true,
          trim: true
        },

        instructions: {
          type: String,
          default: ""
        }
      }
    ],

    notes: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Prescription", prescriptionSchema);