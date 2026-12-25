import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:8000";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        // Verify that the logged-in user is an admin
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

        // Fetch all registered users
        const response = await fetch(`${API_URL}/api/admin/users`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch users");
        }

        setUsers(data.users || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, [navigate]);

  const totalUsers = users.length;
  const totalJobseekers = users.filter(
    (user) => user.role === "jobseeker"
  ).length;
  const totalEmployers = users.filter(
    (user) => user.role === "employer"
  ).length;

  if (loading) {
    return <p className="p-8">Loading admin dashboard...</p>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
            JobHunt Administration
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your JobHunt platform and registered users.
          </p>
        </div>

        {error && (
          <p className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-500">Total Users</p>
            <h2 className="mt-3 text-4xl font-bold text-slate-900">
              {totalUsers}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-500">Jobseekers</p>
            <h2 className="mt-3 text-4xl font-bold text-blue-700">
              {totalJobseekers}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-500">Employers</p>
            <h2 className="mt-3 text-4xl font-bold text-emerald-700">
              {totalEmployers}
            </h2>
          </div>
        </div>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Registered Users
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View accounts registered on JobHunt.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/admin/users")}
              className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
            >
              Manage Users
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-3">Name</th>
                  <th className="py-3">Email</th>
                  <th className="py-3">Role</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-100"
                  >
                    <td className="py-4 font-medium text-slate-900">
                      {user.name}
                    </td>

                    <td className="py-4 text-slate-600">
                      {user.email}
                    </td>

                    <td className="py-4 capitalize text-slate-600">
                      {user.role}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {users.length === 0 && !error && (
              <p className="py-6 text-center text-slate-500">
                No registered users found.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}