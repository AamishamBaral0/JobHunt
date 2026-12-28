import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createJob, getJob, updateJob } from "../api/jobs";

const empty = {
  title: "",
  company: "",
  location: "",
  job_type: "Full-time",
  working_hours: "",
  experience: "",
  qualification: "",
  required_skills: "",
  salary: "",
  description: "",
};

const labels = {
  title: "Job Title",
  company: "Company Name",
  location: "Location",
  job_type: "Job Type",
  working_hours: "Working Hours",
  experience: "Required Experience",
  qualification: "Qualification",
  required_skills: "Required Skills",
  salary: "Salary",
  description: "Job Description",
};

export default function JobForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(Boolean(id));
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    setForm(empty);
    setError("");
    setLoadFailed(false);

    if (!id) {
      setBusy(false);
      return;
    }

    setBusy(true);

    getJob(id)
      .then((job) => {
        setForm(
          Object.fromEntries(
            Object.keys(empty).map((key) => [
              key,
              job[key] ?? "",
            ])
          )
        );
      })
      .catch(() => {
        setLoadFailed(true);
        setError("Could not load this job.");
      })
      .finally(() => setBusy(false));
  }, [id]);

  const change = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();

    const required = Object.keys(empty).filter(
      (key) => key !== "salary"
    );

    if (required.some((key) => !form[key].trim())) {
      setError("Please complete all required fields.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      if (id) {
        await updateJob(id, form);
      } else {
        await createJob(form);
      }

      navigate("/my-jobs");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not save the job."
      );
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <h1 className="mb-2 text-3xl font-bold text-slate-900">
          {id ? "Edit Job" : "Post a Job"}
        </h1>

        <p className="mb-6 text-slate-500">
          Enter the requirements applicants should know before applying.
        </p>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-lg bg-red-50 p-3 text-red-700"
          >
            {error}
          </p>
        )}

        <form onSubmit={submit} className="space-y-5">
          {Object.keys(empty).map((name) => (
            <div key={name}>
              <label
                htmlFor={name}
                className="mb-2 block font-semibold text-slate-700"
              >
                {labels[name]}
              </label>

              {name === "job_type" ? (
                <select
                  id={name}
                  name={name}
                  value={form[name]}
                  onChange={change}
                  className="w-full rounded-lg border p-3"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Contract">Contract</option>
                </select>
              ) : name === "description" ||
                name === "qualification" ||
                name === "required_skills" ? (
                <textarea
                  id={name}
                  name={name}
                  value={form[name]}
                  onChange={change}
                  rows={name === "description" ? 5 : 3}
                  required
                  className="w-full rounded-lg border p-3"
                />
              ) : (
                <input
                  id={name}
                  name={name}
                  value={form[name]}
                  onChange={change}
                  required={name !== "salary"}
                  placeholder={
                    name === "working_hours"
                      ? "Example: 9 AM - 5 PM"
                      : name === "experience"
                      ? "Example: 2+ years"
                      : name === "salary"
                      ? "Example: NPR 50,000/month"
                      : ""
                  }
                  className="w-full rounded-lg border p-3"
                />
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={busy || loadFailed}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {busy
              ? "Saving..."
              : id
              ? "Save Changes"
              : "Publish Job"}
          </button>
        </form>
      </div>
    </main>
  );
}