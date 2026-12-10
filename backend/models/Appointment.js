const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },

    patientName: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },

    phone: {
      type: String,
      required: true,
      match: /^[0-9]{10}$/
    },

    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/
    },

    time: {
      type: String,
      required: true,
      enum: [
        "09:00 AM",
        "10:00 AM",
        "11:00 AM",
        "12:00 PM",
        "03:00 PM",
        "04:00 PM",
        "05:00 PM",
        "06:00 PM"
      ]
    },

    fee: {
      type: Number,
      required: true,
      min: 0
    },

    status: {
      type: String,
      enum: ["Confirmed", "Cancelled", "Completed"],
      default: "Confirmed"
    }
  },
  {
    timestamps: true
  }
);

// Prevent double booking
appointmentSchema.index(
  {
    doctorId: 1,
    date: 1,
    time: 1
  },
  {
    unique: true,
    partialFilterExpression: {
      status: "Confirmed"
    }
  }
);

module.exports = mongoose.model(
  "Appointment",
  appointmentSchema
);