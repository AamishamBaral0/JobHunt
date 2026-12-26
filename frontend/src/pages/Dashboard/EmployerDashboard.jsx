import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  MapPin,
  PlusSquare,
  ArrowRight,
  BriefcaseBusiness,
  RefreshCw,
  CalendarDays,
} from "lucide-react";

import { getMyJobs } from "../../api/jobs";
import { Card, StatCard } from "../../components/DashboardUI";

export default function EmployerDashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadJobs() {
      try {
        const data = await getMyJobs();

        if (active) {
          setJobs(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError("Could not load your jobs. Please try again later.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadJobs();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* WELCOME SECTION */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-5 text-white sm:p-8 lg:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold sm:text-sm">
            <Building2 size={16} />
            Employer Workspace
          </div>

          <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
            Welcome, {user?.name || "Employer"}!
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
            Manage your job postings, connect with candidates, and
            discover the right talent for your organization.
          </p>

          <Link
            to="/jobs/new"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            <PlusSquare size={18} />
            Post a New Job
          </Link>
        </div>

        <BriefcaseBusiness
          size={180}
          className="pointer-events-none absolute -bottom-10 -right-8 hidden text-white/10 md:block"
          aria-hidden="true"
        />
      </section>

      {/* STATISTICS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          value={loading ? "..." : jobs.length}
          label="Your Job Posts"
          to="/my-jobs"
        />
      </section>

      {/* JOB POSTINGS */}
      <Card title="Your Job Postings" viewAllTo="/my-jobs">
        {loading && (
          <div className="flex items-center gap-3 py-6 text-sm text-slate-500">
            <RefreshCw size={18} className="animate-spin" />
            Loading your job postings...
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {!loading && !error && jobs.length === 0 && (
          <div className="py-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <BriefcaseBusiness size={26} />
            </div>

            <h3 className="text-lg font-semibold text-slate-900">
              No job postings yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Start reaching potential candidates by creating your
              first job posting.
            </p>

            <Link
              to="/jobs/new"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <PlusSquare size={17} />
              Post a Job
            </Link>
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className="grid gap-4 xl:grid-cols-2">
            {jobs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-lg font-bold text-white">
                    {job.company?.charAt(0)?.toUpperCase() || "?"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-base font-bold text-slate-900 sm:text-lg">
                      {job.title}
                    </h3>

                    <p className="mt-1 break-words text-sm font-medium text-slate-600">
                      {job.company}
                    </p>

                    <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-500">
                      <MapPin
                        size={16}
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                      />

                      <span className="break-words">
                        {job.location || "Location not specified"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-600">
                      {job.salary || "Salary not specified"}
                    </p>

                    {job.created_at && (
                      <p className="flex items-center gap-1.5 text-xs text-slate-500">
                        <CalendarDays size={14} />
                        Posted{" "}
                        {new Date(job.created_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600">
                    View Job
                    <ArrowRight size={16} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}