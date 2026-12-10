import { HeartPulse } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-logo">
        <HeartPulse size={26} />
        MediBook
      </div>

      <p>Your Health, Our Priority.</p>

      <p>
        © {new Date().getFullYear()} MediBook.
        All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;