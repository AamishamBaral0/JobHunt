import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  MapPin,
  PlusCircle,
  Pencil,
  Trash2,
  Users,
  RefreshCw,
} from "lucide-react";

import { getMyJobs, deleteJob } from "../api/jobs";

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  async function loadJobs() {
    setLoading(true);
    setError("");

    try {
      const data = await getMyJobs();
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load your posted jobs."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, []);

  async function handleDelete(jobId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job? Its applications will also be deleted."
    );

    if (!confirmed) return;

    setDeletingId(jobId);
    setError("");
    setMessage("");

    try {
      await deleteJob(jobId);

      setJobs((previous) =>
        previous.filter((job) => job.id !== jobId)
      );

      setMessage("Job deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete job."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* HEADER */}
        <section className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white sm:p-10">
          <div className="flex items-center gap-3">
            <BriefcaseBusiness size={30} />

            <h1 className="text-3xl font-extrabold">
              Manage My Jobs
            </h1>
          </div>

          <p className="mt-3 text-blue-100">
            Manage your job postings and review applicants.
          </p>

          <Link
            to="/jobs/new"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-blue-700 hover:bg-blue-50"
          >
            <PlusCircle size={19} />
            Post New Job
          </Link>
        </section>

        {/* MESSAGES */}
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-4 text-red-700"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="rounded-lg bg-green-50 p-4 text-green-700"
          >
            {message}
          </p>
        )}

        {/* JOB LIST */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            My Posted Jobs
          </h2>

          {loading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <RefreshCw
                size={19}
                className="animate-spin"
              />
              Loading your jobs...
            </div>
          ) : jobs.length === 0 ? (
            <div className="py-10 text-center">
              <BriefcaseBusiness
                size={42}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-4 text-lg font-bold">
                No jobs posted yet
              </h3>

              <p className="mt-2 text-slate-500">
                Create your first job posting to start receiving applications.
              </p>

              <Link
                to="/jobs/new"
                className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white"
              >
                Post a Job
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {jobs.map((job) => (
                <article
                  key={job.id}
                  className="rounded-xl border border-slate-200 p-5 transition hover:shadow-md"
                >
                  <h3 className="text-xl font-bold text-slate-900">
                    {job.title}
                  </h3>

                  <p className="mt-2 font-medium text-blue-600">
                    {job.company}
                  </p>

                  <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={17} />
                    {job.location || "Location not specified"}
                  </p>

                  <p className="mt-3 text-sm text-slate-600">
                    {job.job_type || "Job type not specified"}
                  </p>

                  <p className="mt-2 text-sm text-slate-600">
                    Salary: {job.salary || "Not specified"}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">

                    {/* VIEW APPLICANTS */}
                    <Link
                      to={`/my-jobs/${job.id}/applicants`}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      <Users size={17} />
                      View Applicants
                    </Link>

                    {/* EDIT JOB */}
                    <Link
                      to={`/jobs/${job.id}/edit`}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <Pencil size={17} />
                      Edit
                    </Link>

                    {/* DELETE JOB */}
                    <button
                      type="button"
                      onClick={() => handleDelete(job.id)}
                      disabled={deletingId === job.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                      {deletingId === job.id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}