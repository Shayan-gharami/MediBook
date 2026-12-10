import { useState, useEffect } from "react";
import {
  useParams,
  useLocation,
  useNavigate,
  Link
} from "react-router-dom";
import { CalendarCheck } from "lucide-react";
import API from "../services/api";
import "./Booking.css";

function Booking() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { date, time } = location.state || {};

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const [patient, setPatient] = useState({
    name: "",
    email: "",
    phone: ""
  });

  // Fetch doctor and logged-in patient details
  useEffect(() => {
    const controller = new AbortController();

    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [doctorResponse, userResponse] =
          await Promise.all([
            API.get(`/doctors/${id}`, {
              signal: controller.signal
            }),
            API.get("/auth/profile", {
              signal: controller.signal
            })
          ]);

        setDoctor(doctorResponse.data);

        setPatient({
          name: userResponse.data.user.name,
          email: userResponse.data.user.email,
          phone: ""
        });

      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error.response?.data?.message ||
            "Failed to load appointment details."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => controller.abort();
  }, [id]);

  const handleChange = (e) => {
    setPatient({
      ...patient,
      [e.target.name]: e.target.value
    });
  };

  // Save appointment to MongoDB
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!/^[0-9]{10}$/.test(patient.phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await API.post("/appointments", {
        doctorId: doctor._id,
        date: date,
        time: time,
        phone: patient.phone
      });

      setDoctor((previous) => ({
        ...previous,
        fee: response.data.appointment.fee
      }));

      setConfirmed(true);

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Appointment booking failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="booking-page">
        <p>Loading appointment details...</p>
      </section>
    );
  }

  if (error || !doctor || !doctor.available || !date || !time) {
    return (
      <div className="booking-page">
        <h2>
          {error ||
            "Please select an available doctor and time slot first."}
        </h2>

        <Link to="/doctors" className="back-link">
          Find a Doctor
        </Link>
      </div>
    );
  }

  if (confirmed) {
    return (
      <section className="booking-page">
        <div className="booking-success">

          <CalendarCheck size={70} />

          <h1>Appointment Confirmed!</h1>

          <p>Your appointment has been booked successfully.</p>

          <h3>{doctor.name}</h3>

          <p>Date: {date}</p>
          <p>Time: {time}</p>

          <button
            className="booking-submit"
            onClick={() => navigate("/appointments")}
          >
            View My Appointments
          </button>

          <Link to="/" className="back-link">
            Back to Home
          </Link>

        </div>
      </section>
    );
  }

  return (
    <section className="booking-page">

      <h1>Book Your Appointment</h1>

      <p className="booking-subtitle">
        Enter your details to confirm your appointment.
      </p>

      <div className="booking-layout">

        <div className="booking-form-card">

          <h2>Patient Details</h2>

          <form onSubmit={handleSubmit}>

            <label>Full Name</label>

            <input
              type="text"
              name="name"
              value={patient.name}
              readOnly
              required
            />

            <label>Email Address</label>

            <input
              type="email"
              name="email"
              value={patient.email}
              readOnly
              required
            />

            <label>Phone Number</label>

            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={patient.phone}
              onChange={handleChange}
              pattern="[0-9]{10}"
              maxLength={10}
              required
            />

            <button
              type="submit"
              className="booking-submit"
              disabled={submitting}
            >
              {submitting
                ? "Booking Appointment..."
                : "Confirm Appointment"}
            </button>

          </form>

        </div>

        <div className="booking-summary">

          <h2>Appointment Summary</h2>

          <h3>{doctor.name}</h3>

          <p>{doctor.specialty}</p>

          <hr />

          <p>
            <strong>Date:</strong> {date}
          </p>

          <p>
            <strong>Time:</strong> {time}
          </p>

          <p>
            <strong>Consultation Fee:</strong> ₹{doctor.fee}
          </p>

          <hr />

          <h3>Total: ₹{doctor.fee}</h3>

        </div>

      </div>

    </section>
  );
}

export default Booking;