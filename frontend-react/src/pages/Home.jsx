import { Link } from "react-router-dom";
import {
  HeartPulse,
  Brain,
  Stethoscope,
  Baby,
  CalendarCheck,
  ShieldCheck,
  Clock
} from "lucide-react";

function Home() {
  const specialties = [
    { name: "Cardiology", icon: HeartPulse },
    { name: "Neurology", icon: Brain },
    { name: "General Physician", icon: Stethoscope },
    { name: "Pediatrics", icon: Baby }
  ];

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            YOUR HEALTH, OUR PRIORITY
          </span>

          <h1>
            Book Your Doctor Appointment
            <span> With Ease.</span>
          </h1>

          <p>
            Find trusted doctors, check their availability
            and book appointments at your convenience.
            Quality healthcare is just a click away.
          </p>

          <Link to="/doctors" className="primary-btn">
            Find a Doctor
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800"
            alt="Healthcare professional"
          />
        </div>
      </section>

      <section className="specialties">
        <h2>Find by Specialization</h2>
        <p>Choose the right specialist for your healthcare needs.</p>

        <div className="specialty-grid">
          {specialties.map((item) => (
            <Link
              to={`/doctors?specialty=${encodeURIComponent(item.name)}`}
              className="specialty-card"
              key={item.name}
            >
              <item.icon size={42} />
              <h3>{item.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="features">
        <h2>Why Choose MediBook?</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <CalendarCheck size={40} />
            <h3>Easy Booking</h3>
            <p>Book your appointments in a few simple steps.</p>
          </div>

          <div className="feature-card">
            <ShieldCheck size={40} />
            <h3>Trusted Doctors</h3>
            <p>Find qualified healthcare professionals.</p>
          </div>

          <div className="feature-card">
            <Clock size={40} />
            <h3>Check Availability</h3>
            <p>Choose a convenient date and time slot.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;