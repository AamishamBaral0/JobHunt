import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { getJobs } from "../../api/jobs";
import { Card, StatCard } from "../../components/DashboardUI";

export default function JobSeekerDashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getJobs()
      .then(setJobs)
      .catch(() => setError("Could not load jobs. Please try again later."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="rounded-xl bg-gradient-to-r from-blue-50 to-sky-100 px-6 py-8">
        <h2 className="text-2xl font-bold text-slate-900">Welcome back, {user.name}!</h2>
        <p className="mt-1 text-slate-600">Find your next opportunity.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard value={jobs.length} label="Available Jobs" to="/jobs" />
      </div>

      <Card title="Available Jobs" viewAllTo="/jobs">
        {loading && <p className="text-sm text-slate-500">Loading jobs...</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {!loading && !error && jobs.length === 0 && (
          <p className="text-sm text-slate-500">There are no jobs available right now.</p>
        )}
        {!loading && !error && jobs.length > 0 && (
          <div className="space-y-3">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col gap-4 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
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
                <Link
                  to={`/jobs/${job.id}`}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
                >
                  View Job
                </Link>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
