import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/auth";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", role: "jobseeker" });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (form.name.trim().length < 2) return "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Enter a valid email address.";
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      return "Password needs at least 8 characters, with a letter and a number.";
    }
    if (form.password !== form.confirmPassword) return "Passwords do not match.";
    if (!agreed) return "Please accept the Terms and Conditions.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    setLoading(true);
    try {
      const { name, email, password, role } = form;
      await registerUser({ name: name.trim(), email: email.trim(), password, role });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const input = "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="flex justify-center px-4 py-16">
      <form onSubmit={handleSubmit} noValidate className="bg-white p-8 rounded-xl shadow-md w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold text-center">Create an account</h2>
        {error && <p role="alert" className="bg-red-100 text-red-700 p-2 rounded text-sm">{error}</p>}

        <input name="name" aria-label="Full name" placeholder="Full name" value={form.name} onChange={handleChange} className={input} />
        <input name="email" type="email" aria-label="Email" placeholder="Email" value={form.email} onChange={handleChange} className={input} />
        <input name="password" type="password" aria-label="Password" placeholder="Password" value={form.password} onChange={handleChange} className={input} />
        <input name="confirmPassword" type="password" aria-label="Confirm password" placeholder="Confirm password" value={form.confirmPassword} onChange={handleChange} className={input} />
        <select name="role" aria-label="Role" value={form.role} onChange={handleChange} className={input}>
          <option value="jobseeker">Job Seeker</option>
          <option value="employer">Employer</option>
        </select>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          I agree to the <Link to="/terms" className="text-blue-600 hover:underline">Terms and Conditions</Link>
        </label>

        <button disabled={loading} className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Creating..." : "Register"}
        </button>
        <p className="text-center text-sm">
          Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
}