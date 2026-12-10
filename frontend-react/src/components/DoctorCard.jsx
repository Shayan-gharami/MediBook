import { Link } from "react-router-dom";
import { Stethoscope, CalendarDays } from "lucide-react";

function DoctorCard({ doctor }) {
  return (
    <div className="doctor-card">
      <div className="doctor-avatar">
        <Stethoscope size={55} />
      </div>

      <div className="doctor-info">
        <span className={doctor.available ? "available" : "unavailable"}>
          {doctor.available ? "● Available" : "● Unavailable"}
        </span>

        <h3>{doctor.name}</h3>
        <p>{doctor.specialty}</p>
        <p>{doctor.experience} years of experience</p>

        <h4>₹{doctor.fee} / Consultation</h4>

        {doctor.available ? (
          <Link to={`/doctor/${doctor._id}`} className="book-btn">
            <CalendarDays size={18} />
            Book Appointment
          </Link>
        ) : (
          <button className="book-btn" disabled>
            Not Available
          </button>
        )}
      </div>
    </div>
  );
}

export default DoctorCard;