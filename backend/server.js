const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

const Appointment = require("./models/Appointment");

dotenv.config();

const app = express();

// Middleware
// Allow React frontend and AngularJS admin dashboard
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5175"
  ]
}));

app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// Doctor routes
app.use("/api/doctors", doctorRoutes);

// Appointment routes
app.use("/api/appointments", appointmentRoutes);

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to MediBook API",
    status: "Backend is running successfully"
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  const connected =
    mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,
    message: connected
      ? "MediBook API is healthy"
      : "Database is disconnected",
    database: connected
      ? "Connected"
      : "Disconnected"
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
  try {
    await connectDB();

    // Initialize appointment indexes
    await Appointment.createIndexes();

    console.log("Appointment indexes initialized");

    app.listen(PORT, () => {
      console.log(`MediBook server running on port ${PORT}`);
      console.log(`http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();