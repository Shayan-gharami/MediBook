import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import DoctorCard from "../components/DoctorCard";
import API from "../services/api";

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams, setSearchParams] = useSearchParams();

  const specialty = searchParams.get("specialty") || "All";

  // Fetch doctors from backend
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/doctors");

        setDoctors(response.data);

      } catch (error) {
        setError(
          error.response?.data?.message ||
          "Failed to fetch doctors. Please try again."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // Search and filter doctors
  const filteredDoctors = doctors.filter((doctor) => {
    return (
      doctor.name.toLowerCase().includes(search.toLowerCase()) &&
      (specialty === "All" || doctor.specialty === specialty)
    );
  });

  return (
    <section className="doctors-page">

      <div className="doctors-heading">
        <h1>Find Your Doctor</h1>
        <p>Browse our doctors and book your appointment.</p>
      </div>

      <div className="doctor-filters">
        <div className="doctor-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search doctor by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={specialty}
          onChange={(e) =>
            setSearchParams({ specialty: e.target.value })
          }
        >
          <option value="All">All Specializations</option>
          <option value="Cardiology">Cardiology</option>
          <option value="Neurology">Neurology</option>
          <option value="General Physician">
            General Physician
          </option>
          <option value="Pediatrics">Pediatrics</option>
        </select>
      </div>

      {loading ? (
        <p className="no-doctors">Loading doctors...</p>
      ) : error ? (
        <p className="no-doctors">{error}</p>
      ) : (
        <>
          <p className="doctor-count">
            {filteredDoctors.length} doctors found
          </p>

          <div className="doctors-grid">
            {filteredDoctors.map((doctor) => (
              <DoctorCard
                key={doctor._id}
                doctor={doctor}
              />
            ))}
          </div>

          {filteredDoctors.length === 0 && (
            <p className="no-doctors">No doctors found.</p>
          )}
        </>
      )}

    </section>
  );
}

export default Doctors;