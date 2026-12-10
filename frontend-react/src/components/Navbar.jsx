import { Link, useNavigate } from "react-router-dom";
import { HeartPulse } from "lucide-react";
import { useState, useEffect } from "react";

function Navbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      return token && storedUser
        ? JSON.parse(storedUser)
        : null;
    } catch {
      return null;
    }
  });

  // Update Navbar when authentication changes
  useEffect(() => {
    const updateUser = () => {
      try {
        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        setUser(
          token && storedUser
            ? JSON.parse(storedUser)
            : null
        );
      } catch {
        setUser(null);
      }
    };

    window.addEventListener("authChange", updateUser);
    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener("authChange", updateUser);
      window.removeEventListener("storage", updateUser);
    };
  }, []);

  // Logout functionality
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);

    window.dispatchEvent(new Event("authChange"));

    alert("Logout successful");

    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <HeartPulse size={32} />
        Medi<span>Book</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/doctors">Doctors</Link>
        <Link to="/appointments">Appointments</Link>

        {user ? (
          <>
            <span>Hi, {user.name}</span>

            <Link
              to="/login"
              className="login-btn"
              onClick={(e) => {
                e.preventDefault();
                handleLogout();
              }}
            >
              Logout
            </Link>
          </>
        ) : (
          <Link to="/login" className="login-btn">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;