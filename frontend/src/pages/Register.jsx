import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  LockKeyhole,
  BriefcaseBusiness,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { registerUser } from "../api/auth";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "jobseeker",
  });

  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const validate = () => {
    if (form.name.trim().length < 2) {
      return "Please enter your full name.";
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      return "Please enter a valid email address.";
    }

    if (
      form.password.length < 8 ||
      !/[A-Za-z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      return "Password must have at least 8 characters, including a letter and a number.";
    }

    if (form.password !== form.confirmPassword) {
      return "Passwords do not match.";
    }

    if (!["jobseeker", "employer"].includes(form.role)) {
      return "Please select a valid account type.";
    }

    if (!agreed) {
      return "Please accept the Terms and Conditions.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const problem = validate();
    setError(problem);

    if (problem) return;

    setLoading(true);

    try {
      const { name, email, password, role } = form;

      await registerUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      navigate("/login", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <div className="w-full bg-[#f7f9fc]">
      <div className="mx-auto grid min-h-[calc(100vh-90px)] w-full max-w-[1600px] lg:grid-cols-2">
        {/* LEFT INFORMATION PANEL */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-800 px-10 py-16 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div>
            <div className="mb-12 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium">
              <Sparkles size={16} />
              Start something new
            </div>

            <h1 className="max-w-xl text-5xl font-extrabold leading-tight tracking-tight xl:text-6xl">
              Your future starts with one step.
            </h1>

            <p className="mt-7 max-w-lg text-lg leading-8 text-blue-100">
              Join JobHunt to explore career opportunities, connect
              with employers, and build your professional journey.
            </p>
          </div>

          <div className="space-y-5">
            {[
              "Discover opportunities that match your goals.",
              "Connect with employers and talented candidates.",
              "Manage your career journey in one place.",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <CheckCircle2
                  size={22}
                  className="mt-1 shrink-0 text-blue-100"
                />
                <p className="text-base leading-7 text-blue-50">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* REGISTRATION FORM */}
        <section className="flex min-w-0 items-center justify-center px-4 py-10 sm:px-8 sm:py-14 lg:px-12">
          <div className="w-full max-w-[500px]">
            <div className="mb-7 text-center lg:text-left">
              <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <BriefcaseBusiness size={27} />
              </div>

              <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                Join JobHunt
              </p>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Create your account
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                Start exploring opportunities and connecting with people.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
            >
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              {/* FULL NAME */}
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>

                <div className="relative">
                  <UserRound
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    className={`${inputClass} pl-12`}
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="register-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={handleChange}
                    className={`${inputClass} pl-12`}
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="register-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={handleChange}
                    className={`${inputClass} pl-12`}
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  At least 8 characters, including a letter and number.
                </p>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Confirm your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className={`${inputClass} pl-12`}
                  />
                </div>
              </div>

              {/* ACCOUNT TYPE */}
              <div>
                <label
                  htmlFor="register-role"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Account Type
                </label>

                <select
                  id="register-role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="jobseeker">Job Seeker</option>
                  <option value="employer">Employer</option>
                </select>
              </div>

              {/* TERMS */}
              <div className="flex items-start gap-3">
                <input
                  id="register-terms"
                  type="checkbox"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
                />

                <label
                  htmlFor="register-terms"
                  className="text-sm leading-6 text-slate-600"
                >
                  I agree to the{" "}
                  <Link
                    to="/terms"
                    className="font-semibold text-blue-600 hover:underline"
                  >
                    Terms and Conditions
                  </Link>
                </label>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create Account"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-blue-600 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}