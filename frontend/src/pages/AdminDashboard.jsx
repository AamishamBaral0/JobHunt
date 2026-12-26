import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  BriefcaseBusiness,
  UserRound,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

const API_URL = "http://localhost:8000";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        // Verify admin authentication
        const authResponse = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });

        if (!authResponse.ok) {
          navigate("/login", { replace: true });
          return;
        }

        const authData = await authResponse.json();

        if (authData.user?.role !== "admin") {
          navigate("/dashboard", { replace: true });
          return;
        }

        if (active) {
          setAdmin(authData.user);
        }

        // Load registered users
        const response = await fetch(`${API_URL}/api/admin/users`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load users");
        }

        if (active) {
          setUsers(data.users || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [navigate]);

  const jobseekers = users.filter(
    (user) => user.role === "jobseeker"
  ).length;

  const employers = users.filter(
    (user) => user.role === "employer"
  ).length;

  const stats = [
    {
      label: "Total Accounts",
      value: users.length,
      icon: Users,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Jobseekers",
      value: jobseekers,
      icon: UserRound,
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Employers",
      value: employers,
      icon: BriefcaseBusiness,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-slate-500">
        <RefreshCw size={20} className="animate-spin" />
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full bg-[#f7f9fc] px-4 py-6 sm:px-8 sm:py-10 lg:px-12">
      <div className="mx-auto w-full max-w-[1600px]">
        {/* HEADER */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 sm:text-sm">
              <ShieldCheck size={16} />
              JobHunt Administration
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Admin Dashboard
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Welcome back, {admin?.name || "Administrator"}.
              Manage your platform and registered users in one place.
            </p>
          </div>

          <Link
            to="/admin/users"
            className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:self-auto"
          >
            Manage Users
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {/* STATISTICS */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <article
              key={label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {label}
                  </p>

                  <h2 className="mt-4 text-4xl font-extrabold text-slate-900 sm:text-5xl">
                    {value}
                  </h2>
                </div>

                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}
                >
                  <Icon size={24} />
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* USERS TABLE */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Registered Users
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View accounts currently registered on JobHunt.
              </p>
            </div>

            <Link
              to="/admin/users"
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View All Users
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* DESKTOP TABLE */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-t border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {user.name}
                    </td>

                    <td className="break-all px-6 py-4 text-sm text-slate-600">
                      {user.email}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                        {user.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE USER CARDS */}
          <div className="divide-y divide-slate-100 md:hidden">
            {users.map((user) => (
              <article key={user.id} className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-semibold text-slate-900">
                      {user.name}
                    </h3>

                    <p className="mt-1 break-all text-sm text-slate-500">
                      {user.email}
                    </p>

                    <span className="mt-3 inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                      {user.role}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {users.length === 0 && !error && (
            <p className="py-10 text-center text-sm text-slate-500">
              No registered users found.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}