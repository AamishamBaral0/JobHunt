import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-white border-t py-6 text-center text-sm text-gray-500">
      © {new Date().getFullYear()} JobHunt ·{" "}
      <Link to="/terms" className="hover:text-blue-600">Terms & Conditions</Link>
    </footer>
  );
}