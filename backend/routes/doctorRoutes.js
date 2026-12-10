const express = require("express");

const {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor
} = require("../controllers/doctorController");

const {
  protect
} = require("../middleware/authMiddleware");

const {
  adminOnly
} = require("../middleware/adminMiddleware");

const router = express.Router();

// Public routes
router.get("/", getDoctors);
router.get("/:id", getDoctorById);

// Admin protected routes
router.post("/", protect, adminOnly, createDoctor);

router.put("/:id", protect, adminOnly, updateDoctor);

router.delete("/:id", protect, adminOnly, deleteDoctor);

module.exports = router;