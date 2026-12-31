
const mongoose = require("mongoose");

const clinicSchema = new mongoose.Schema(
  {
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

    workingHours: {
      type: [
        {
          day: {
            type: String,
            required: true
          },
          open: {
            type: String,
            default: "09:00"
          },
          close: {
            type: String,
            default: "18:00"
          },
          off: {
            type: Boolean,
            default: false
          }
        }
      ],
      default: [
        { day: "Monday", open: "09:00", close: "18:00", off: false },
        { day: "Tuesday", open: "09:00", close: "18:00", off: false },
        { day: "Wednesday", open: "09:00", close: "18:00", off: false },
        { day: "Thursday", open: "09:00", close: "18:00", off: false },
        { day: "Friday", open: "09:00", close: "18:00", off: false },
        { day: "Saturday", open: "09:00", close: "15:00", off: false },
        { day: "Sunday", open: "09:00", close: "18:00", off: true }
      ]
    },

    systemPreferences: {
      dateFormat: {
        type: String,
        enum: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
        default: "DD/MM/YYYY"
      },
      emailNotifications: {
        type: Boolean,
        default: true
      },
      appointmentReminders: {
        type: Boolean,
        default: true
      },
      lowStockAlerts: {
        type: Boolean,
        default: true
      }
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
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Clinic", clinicSchema);
