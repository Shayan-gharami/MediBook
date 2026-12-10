const express = require("express");

const {
  bookAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  getBookedSlots
} = require("../controllers/appointmentController");

const {
  protect
} = require("../middleware/authMiddleware");

const {
  adminOnly
} = require("../middleware/adminMiddleware");

const router = express.Router();

// Public route
router.get("/slots/:doctorId", getBookedSlots);

// Patient routes
router.post("/", protect, bookAppointment);

router.get("/my", protect, getMyAppointments);

// Admin route
router.get("/", protect, adminOnly, getAllAppointments);

// Cancel appointment
router.patch("/:id/cancel", protect, cancelAppointment);

module.exports = router;