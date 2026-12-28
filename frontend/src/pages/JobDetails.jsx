import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getJob } from "../api/jobs";
import client from "../api/client";

export default function JobDetails() {
  const { id } = useParams();

  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getJob(id)
      .then(setJob)
      .catch(() => setError("Could not load this job."));
  }, [id]);

  const apply = async () => {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await client.post(`/applications/jobs/${id}/apply`);
      setMessage(response.data.message);
    } catch (err) {
      setError(
        err.response?.data?.message || "Application failed"
      );
    } finally {
      setBusy(false);
    }
  };

  if (!job) return <main className="p-8">{error || "Loading..."}</main>;

  const details = [
    ["Company", job.company],
    ["Location", job.location],
    ["Job Type", job.job_type],
    ["Working Hours", job.working_hours],
    ["Experience", job.experience],
    ["Qualification", job.qualification],
    ["Required Skills", job.required_skills],
    ["Salary", job.salary],
  ];

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-4xl rounded-xl bg-white p-8 shadow">
        <Link to="/jobs" className="text-blue-600">
          ← Back to Jobs
        </Link>

        <h1 className="mt-5 text-3xl font-bold">{job.title}</h1>

        <div className="mt-6 space-y-4">
          {details.map(([label, value]) => (
            <div key={label} className="border-b pb-3">
              <strong>{label}</strong>
              <p className="whitespace-pre-line">{value || "Not specified"}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-6 text-xl font-bold">Job Description</h2>
        <p className="mt-2 whitespace-pre-line">{job.description}</p>

        {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
        {message && <p role="status" className="mt-4 text-green-600">{message}</p>}

        <button
          onClick={apply}
          disabled={busy}
          className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Applying..." : "Apply Now"}
        </button>
      </div>
    </main>
  );
}