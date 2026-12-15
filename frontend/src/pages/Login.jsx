import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../api/auth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");


    const email = form.email.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (!form.password) return setError("Enter your password.");

    setLoading(true);
    try {
      const res = await loginUser({ email, password: form.password });
      // Works whether loginUser returns the axios response or just its data
      const data = res?.data ?? res;
      const user = data?.user ?? data;

      if (!user?.role) {
        setError("Login worked, but the server did not send the user's role.");
        return;
      }


      localStorage.setItem("user", JSON.stringify(user));
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const input = "w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="flex justify-center px-4 py-16">
      <form onSubmit={handleSubmit} noValidate className="bg-white p-8 rounded-xl shadow-md w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold text-center">Welcome back</h2>


        {error && <p role="alert" className="bg-red-100 text-red-700 p-2 rounded text-sm">{error}</p>}

        <input name="email" type="email" aria-label="Email" placeholder="Email" value={form.email} onChange={handleChange} className={input} />
        <input name="password" type="password" aria-label="Password" placeholder="Password" value={form.password} onChange={handleChange} className={input} />

        <button disabled={loading} className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="text-center text-sm">
          Don't have an account? <Link to="/register" className="text-blue-600 hover:underline">Register</Link>
        </p>
      </form>
    </div>
  );
}