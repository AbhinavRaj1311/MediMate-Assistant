const mongoose = require("mongoose");

const medicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    medicineName: {
      type: String,
      required: true,
      trim: true,
    },
    dosage: {
      type: String,
      required: true,
      trim: true,
    },
    time: [
      {
        type: String,
        match: /^([01]\d|2[0-3]):([0-5]\d)$/,
      },
    ],
    frequency: {
      type: String,
      enum: ["daily", "weekly", "every-8-hours", "every-12-hours", "custom"],
      required: true,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
      default: null,
    },
    instructions: {
      type: String,
      default: "",
      trim: true,
    },
    lastReminderAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Medication", medicationSchema);
