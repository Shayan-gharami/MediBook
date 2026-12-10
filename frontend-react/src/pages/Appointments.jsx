import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  Stethoscope,
  ClipboardList
} from "lucide-react";

import API from "../services/api";
import "./Appointments.css";

function Appointments() {

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // Fetch appointments from MongoDB
  useEffect(() => {
    const controller = new AbortController();

    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/appointments/my", {
          signal: controller.signal
        });

        setAppointments(response.data);

      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error.response?.data?.message ||
            "Failed to fetch appointments."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAppointments();

    return () => controller.abort();
  }, []);

  // Cancel appointment through backend API
  const cancelAppointment = async (id) => {

    if (cancellingId) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(id);

      const response = await API.patch(
        `/appointments/${id}/cancel`
      );

      setAppointments((previousAppointments) =>
        previousAppointments.map((appointment) =>
          appointment._id === id
            ? {
                ...appointment,
                status: response.data.appointment.status
              }
            : appointment
        )
      );

      alert("Appointment cancelled successfully.");

    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Failed to cancel appointment."
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <section className="appointments-page">

      <h1>My Appointments</h1>

      <p className="appointments-subtitle">
        View and manage your doctor appointments.
      </p>

      {loading ? (

        <div className="appointments-empty">
          <ClipboardList size={70} />
          <h2>Loading Appointments...</h2>
          <p>Please wait.</p>
        </div>

      ) : error ? (

        <div className="appointments-empty">
          <ClipboardList size={70} />
          <h2>Unable to Load Appointments</h2>
          <p>{error}</p>

          <button
            className="appointments-book-btn"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>

      ) : appointments.length === 0 ? (

        <div className="appointments-empty">

          <ClipboardList size={70} />

          <h2>No Appointments Yet</h2>

          <p>You haven't booked any appointments.</p>

          <Link
            to="/doctors"
            className="appointments-book-btn"
          >
            Find a Doctor
          </Link>

        </div>

      ) : (

        <div className="appointments-grid">

          {appointments.map((appointment) => (

            <div
              className="appointment-card"
              key={appointment._id}
            >

              <div className="appointment-header">

                <div className="appointment-avatar">
                  <Stethoscope size={32} />
                </div>

                <div>
                  <h2>
                    {appointment.doctorId?.name ||
                      "Doctor unavailable"}
                  </h2>

                  <p>
                    {appointment.doctorId?.specialty}
                  </p>
                </div>

              </div>

              <span
                className={
                  appointment.status === "Confirmed"
                    ? "appointment-status status-confirmed"
                    : appointment.status === "Cancelled"
                    ? "appointment-status status-cancelled"
                    : "appointment-status"
                }
              >
                {appointment.status}
              </span>

              <div className="appointment-info">

                <p>
                  <strong>Patient:</strong>{" "}
                  {appointment.patientName}
                </p>

                <p>
                  <CalendarDays size={18} />
                  {appointment.date}
                </p>

                <p>
                  <Clock size={18} />
                  {appointment.time}
                </p>

                <p>
                  <strong>Consultation Fee:</strong>
                  ₹{appointment.fee}
                </p>

              </div>

              {appointment.status === "Confirmed" && (

                <button
                  className="appointment-cancel-btn"
                  disabled={cancellingId !== null}
                  onClick={() =>
                    cancelAppointment(appointment._id)
                  }
                >
                  {cancellingId === appointment._id
                    ? "Cancelling..."
                    : "Cancel Appointment"}
                </button>

              )}

            </div>

          ))}

        </div>

      )}

    </section>
  );
}

export default Appointments;