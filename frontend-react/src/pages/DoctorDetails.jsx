import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Stethoscope, CalendarDays } from "lucide-react";
import API from "../services/api";
import "./DoctorDetails.css";

function DoctorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata"
  });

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

  // Fetch doctor details
  useEffect(() => {
    const controller = new AbortController();

    const fetchDoctor = async () => {
      try {
        setLoading(true);
        setError("");
        setDoctor(null);

        const response = await API.get(`/doctors/${id}`, {
          signal: controller.signal
        });

        setDoctor(response.data);

      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error.response?.data?.message ||
            "Failed to fetch doctor details."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchDoctor();

    return () => controller.abort();
  }, [id]);

  // Fetch available and booked time slots
  useEffect(() => {
    const controller = new AbortController();

    setAvailableSlots([]);
    setBookedSlots([]);
    setTime("");
    setSlotsError("");
    setSlotsLoading(false);

    if (!date) return;

    const fetchSlots = async () => {
      try {
        setSlotsLoading(true);

        const response = await API.get(
          `/appointments/slots/${id}`,
          {
            params: { date },
            signal: controller.signal
          }
        );

        setAvailableSlots(response.data.availableSlots);
        setBookedSlots(response.data.bookedSlots);

      } catch (error) {
        if (!controller.signal.aborted) {
          setSlotsError(
            error.response?.data?.message ||
            "Failed to fetch available time slots."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSlotsLoading(false);
        }
      }
    };

    fetchSlots();

    return () => controller.abort();
  }, [id, date]);

  // Continue to booking page
  const handleBooking = () => {
    if (!date || !time || !availableSlots.includes(time)) {
      alert("Please select an available date and time.");
      return;
    }

    navigate(`/booking/${doctor._id}`, {
      state: {
        date: date,
        time: time
      }
    });
  };

  if (loading) {
    return (
      <section className="details-page">
        <p>Loading doctor details...</p>
      </section>
    );
  }

  if (error || !doctor) {
    return (
      <section className="details-page">
        <Link to="/doctors" className="back-link">
          ← Back to Doctors
        </Link>

        <h2>{error || "Doctor not found"}</h2>
      </section>
    );
  }

  return (
    <section className="details-page">

      <Link to="/doctors" className="back-link">
        ← Back to Doctors
      </Link>

      <div className="details-card">

        <div className="details-avatar">
          <Stethoscope size={90} />
        </div>

        <div className="details-info">
          <h1>{doctor.name}</h1>
          <h3>{doctor.specialty}</h3>

          <p>{doctor.experience} years of experience</p>

          <p className={doctor.available ? "available" : "unavailable"}>
            {doctor.available ? "● Available" : "● Unavailable"}
          </p>

          <h2>₹{doctor.fee}</h2>
          <p>Consultation Fee</p>
        </div>

      </div>

      {doctor.available ? (
        <div className="slot-card">

          <h2>
            <CalendarDays size={24} />
            Select Appointment
          </h2>

          <label htmlFor="appointment-date">
            Select Date
          </label>

          <input
            id="appointment-date"
            type="date"
            min={today}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setTime("");
              setAvailableSlots([]);
              setBookedSlots([]);
            }}
          />

          <h3>Available Time Slots</h3>

          {slotsLoading && (
            <p>Checking available time slots...</p>
          )}

          {slotsError && (
            <p className="unavailable">{slotsError}</p>
          )}

          <div className="time-grid">

            {timeSlots.map((slot) => (
              <button
                key={slot}
                type="button"
                disabled={
                  !date ||
                  slotsLoading ||
                  !availableSlots.includes(slot)
                }
                className={
                  time === slot
                    ? "time-slot selected-slot"
                    : "time-slot"
                }
                onClick={() => setTime(slot)}
              >
                {slot}

                {bookedSlots.includes(slot) && " (Booked)"}
              </button>
            ))}

          </div>

          {date &&
            !slotsLoading &&
            !slotsError &&
            availableSlots.length === 0 && (
              <p>No available time slots for this date.</p>
            )}

          <p>Selected Time: {time || "Not selected"}</p>

          <button
            className="confirm-btn"
            disabled={
              !date ||
              !time ||
              slotsLoading ||
              !availableSlots.includes(time)
            }
            onClick={handleBooking}
          >
            Continue Booking
          </button>

        </div>
      ) : (
        <p>This doctor is currently unavailable.</p>
      )}

    </section>
  );
}

export default DoctorDetails;