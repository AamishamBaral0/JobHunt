import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:8000";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "jobseeker",
};

export default function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadUsers() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/admin/users`, {
        credentials: "include",
      });

      if (response.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      if (response.status === 403) {
        navigate("/dashboard", { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load users");
      }

      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  function startEdit(user) {
    setEditingId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      password: "",
      role: user.role,
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const isEditing = editingId !== null;

    try {
      const url = isEditing
        ? `${API_URL}/api/admin/users/${editingId}`
        : `${API_URL}/api/admin/users`;

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
      };

      if (!isEditing) {
        payload.password = form.password;
      }

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      setMessage(
        isEditing
          ? "User updated successfully!"
          : "User created successfully!"
      );

      setEditingId(null);
      setForm(emptyForm);

      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(user) {
    if (user.role === "admin") {
      setError("Admin accounts cannot be deleted here.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${user.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete user");
      }

      setMessage("User deleted successfully!");
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();

    return (
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  });

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-blue-600">
              JobHunt Administration
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              User Management
            </h1>

            <p className="mt-2 text-slate-500">
              Create, view, update, and manage JobHunt users.
            </p>
          </div>

          <Link
            to="/admin"
            className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Back to Dashboard
          </Link>
        </div>

        {error && (
          <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="mb-5 rounded-lg bg-green-50 p-4 text-green-700">
            {message}
          </p>
        )}

        <section className="mb-8 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            {editingId !== null ? "Edit User" : "Create New User"}
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 md:grid-cols-2"
          >
            <div>
              <label htmlFor="admin-name" className="mb-2 block text-sm font-medium">
                Full Name
              </label>

              <input
                id="admin-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label htmlFor="admin-email" className="mb-2 block text-sm font-medium">
                Email Address
              </label>

              <input
                id="admin-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            {!editingId && (
              <div>
                <label htmlFor="admin-password" className="mb-2 block text-sm font-medium">
                  Password
                </label>

                <input
                  id="admin-password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                />
              </div>
            )}

            <div>
              <label htmlFor="admin-role" className="mb-2 block text-sm font-medium">
                User Role
              </label>

              <select
                id="admin-role"
                name="role"
                value={form.role}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              >
                <option value="jobseeker">Jobseeker</option>
                <option value="employer">Employer</option>
              </select>
            </div>

            <div className="flex flex-wrap items-end gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                  ? "Update User"
                  : "Create User"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-lg bg-slate-200 px-6 py-3 font-medium text-slate-700 hover:bg-slate-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Registered Users
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {users.length} accounts registered
              </p>
            </div>

            <input
              type="search"
              aria-label="Search users"
              placeholder="Search name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 sm:w-72"
            />
          </div>

          {loading ? (
            <p className="py-8 text-center text-slate-500">
              Loading users...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-sm text-slate-500">
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="border-b border-slate-100">
                      <td className="py-4 pr-4 font-medium text-slate-900">
                        {user.name}
                      </td>

                      <td className="py-4 pr-4 text-slate-600">
                        {user.email}
                      </td>

                      <td className="py-4 pr-4 capitalize text-slate-600">
                        {user.role}
                      </td>

                      <td className="py-4">
                        {user.role !== "admin" ? (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(user)}
                              className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(user)}
                              className="rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                            >
                              Delete
                            </button>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-400">
                            Protected
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <p className="py-8 text-center text-slate-500">
                  No users found.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}