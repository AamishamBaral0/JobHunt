import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold text-blue-600">JobHunt</Link>
        <div className="flex gap-4">
          <Link to="/login" className="px-4 py-2 text-gray-700 hover:text-blue-600">Login</Link>
          <Link to="/register" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Register</Link>
        </div>
      </div>
    </nav>
  );
}