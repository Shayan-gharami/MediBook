const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const mongoose = require("mongoose");

const timeSlots = [
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM"
];

// Validate appointment date
const validDate = (date) => {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return false;
  }

  const parsed = new Date(date + "T00:00:00Z");

  return (
    !isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
};

// Check whether appointment is in the future
const isFutureSlot = (date, time) => {
  const [clock, period] = time.split(" ");
  let [hours, minutes] = clock.split(":").map(Number);

  hours = hours % 12;

  if (period === "PM") hours += 12;

  const hour = String(hours).padStart(2, "0");
  const minute = String(minutes).padStart(2, "0");

  const appointmentTime = new Date(
    `${date}T${hour}:${minute}:00+05:30`
  );

  return appointmentTime.getTime() > Date.now();
};

// Book appointment
const bookAppointment = async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({
        message: "Only patients can book appointments"
      });
    }

    const { doctorId, date, time, phone } = req.body;

    if (
      !mongoose.isObjectIdOrHexString(doctorId) ||
      !validDate(date) ||
      !timeSlots.includes(time) ||
      typeof phone !== "string" ||
      !/^[0-9]{10}$/.test(phone)
    ) {
      return res.status(400).json({
        message: "Invalid appointment details"
      });
    }

    if (!isFutureSlot(date, time)) {
      return res.status(400).json({
        message: "Select a future appointment time"
      });
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    if (!doctor.available) {
      return res.status(400).json({
        message: "Doctor is currently unavailable"
      });
    }

    const appointment = await Appointment.create({
      patientId: req.user._id,
      doctorId: doctor._id,
      patientName: req.user.name,
      email: req.user.email,
      phone,
      date,
      time,
      fee: doctor.fee,
      status: "Confirmed"
    });

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This time slot is already booked"
      });
    }

    res.status(500).json({
      message: "Appointment booking failed"
    });
  }
};

// Get patient's appointments
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user._id
    })
      .populate("doctorId", "name specialty")
      .sort({ createdAt: -1 });

    res.status(200).json(appointments);

  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve appointments"
    });
  }
};

// Get all appointments for admin
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("doctorId", "name specialty")
      .sort({ createdAt: -1 });

    res.status(200).json(appointments);

  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve appointments"
    });
  }
};

// Cancel appointment
const cancelAppointment = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        message: "Invalid appointment ID"
      });
    }

    const filter = {
      _id: req.params.id,
      status: "Confirmed"
    };

    if (req.user.role !== "admin") {
      filter.patientId = req.user._id;
    }

    const appointment = await Appointment.findOneAndUpdate(
      filter,
      { $set: { status: "Cancelled" } },
      { returnDocument: "after", runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({
        message: "No cancellable appointment found"
      });
    }

    res.status(200).json({
      message: "Appointment cancelled successfully",
      appointment
    });

  } catch (error) {
    res.status(500).json({
      message: "Cancellation failed"
    });
  }
};

// Get booked time slots
const getBookedSlots = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    if (
      !mongoose.isObjectIdOrHexString(doctorId) ||
      !validDate(date)
    ) {
      return res.status(400).json({
        message: "Invalid doctor ID or date"
      });
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    const appointments = await Appointment.find({
      doctorId,
      date,
      status: "Confirmed"
    }).select("time -_id");

    const bookedSlots = appointments.map(
      appointment => appointment.time
    );

    const availableSlots = doctor.available
      ? timeSlots.filter(
          slot =>
            !bookedSlots.includes(slot) &&
            isFutureSlot(date, slot)
        )
      : [];

    res.status(200).json({
      bookedSlots,
      availableSlots
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve time slots"
    });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  getBookedSlots
};