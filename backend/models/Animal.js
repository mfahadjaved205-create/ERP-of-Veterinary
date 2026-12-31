const mongoose = require("mongoose");

const animalSchema = new mongoose.Schema(
  {
    animalId: {
      type: Number,
      unique: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    species: {
      type: String,
      required: true,
      trim: true
    },

    breed: {
      type: String,
      default: "Unknown",
      trim: true
    },

    gender: {
      type: String,
      enum: ["Male", "Female"],
      required: true
    },

    dateOfBirth: {
      type: Date
    },

    color: {
      type: String,
      default: ""
    },

    weight: {
      type: Number,
      default: 0,
      min: 0
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Animal", animalSchema);