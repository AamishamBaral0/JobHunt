import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, MapPin } from "lucide-react";
import { getMyJobs } from "../../api/jobs";
import { Card, StatCard } from "../../components/DashboardUI";

export default function EmployerDashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyJobs()
      .then(setJobs)
      .catch(() => setError("Could not load your jobs. Please try again later."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-blue-50 to-sky-100 px-6 py-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Welcome, {user.name}!</h2>
          <p className="mt-1 text-slate-600">Manage your job postings.</p>
        </div>
        <Building2 size={72} className="hidden text-blue-500/60 sm:block" aria-hidden="true" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard value={jobs.length} label="Your Job Posts" to="/my-jobs" />
      </div>

      <Card title="Your Job Postings" viewAllTo="/my-jobs">
        {loading && <p className="text-sm text-slate-500">Loading your jobs...</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {!loading && !error && jobs.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">You have not posted any jobs yet.</p>
            <Link
              to="/jobs/new"
              className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Post a Job
            </Link>
          </div>
        )}
        {!loading && !error && jobs.length > 0 && (
          <div className="space-y-3">
            {jobs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4 transition hover:border-blue-300 sm:flex-row sm:items-center"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-blue-700 font-bold text-white">
                  {job.company?.charAt(0)?.toUpperCase() || "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">{job.title}</p>
                  <p className="text-sm text-slate-600">{job.company}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500">
                    <MapPin size={14} aria-hidden="true" /> {job.location}
                  </p>
                  {job.salary && <p className="mt-1 text-sm text-slate-600">{job.salary}</p>}
                </div>
                {job.created_at && (
                  <time
                    className="text-sm text-slate-500"
                    dateTime={job.created_at}
                  >
                    Posted {new Date(job.created_at).toLocaleDateString()}
                  </time>
                )}
              </Link>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
