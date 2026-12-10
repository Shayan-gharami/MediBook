const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

// Select allowed doctor fields
const doctorFields = (body) => {
  const fields = {};

  for (const key of [
    "name",
    "specialty",
    "experience",
    "fee",
    "available",
    "description",
    "image"
  ]) {
    if (Object.hasOwn(body, key)) {
      fields[key] = body[key];
    }
  }

  return fields;
};

// Handle errors
const handleError = (res, error) => {
  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      message: "Invalid doctor data or ID"
    });
  }

  return res.status(500).json({
    message: "Something went wrong"
  });
};

// Add a new doctor
const createDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.create(
      doctorFields(req.body)
    );

    res.status(201).json({
      message: "Doctor added successfully",
      doctor
    });

  } catch (error) {
    handleError(res, error);
  }
};

// Get all doctors
const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .sort({ createdAt: -1 });

    res.status(200).json(doctors);

  } catch (error) {
    handleError(res, error);
  }
};

// Get a single doctor
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(
      req.params.id
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    res.status(200).json(doctor);

  } catch (error) {
    handleError(res, error);
  }
};

// Update doctor information
const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { $set: doctorFields(req.body) },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    res.status(200).json({
      message: "Doctor updated successfully",
      doctor
    });

  } catch (error) {
    handleError(res, error);
  }
};

// Delete a doctor with appointment protection
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(
      req.params.id
    );

    if (!doctor) {
      return res.status(404).json({
        message: "Doctor not found"
      });
    }

    // Check appointment history
    const hasAppointments = await Appointment.exists({
      doctorId: doctor._id
    });

    if (hasAppointments) {
      return res.status(409).json({
        message: "Cannot delete doctor with appointment history. Mark the doctor as unavailable instead."
      });
    }

    // Delete doctor if no appointment history exists
    await Doctor.findByIdAndDelete(doctor._id);

    res.status(200).json({
      message: "Doctor deleted successfully"
    });

  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor
};