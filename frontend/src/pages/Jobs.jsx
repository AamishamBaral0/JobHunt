import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../api/jobs";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

const jobKeywords = {
  backend: [
    "backend",
    "back-end",
    "node",
    "express",
    "server",
    "api",
  ],
  frontend: [
    "frontend",
    "front-end",
    "react",
    "javascript",
    "html",
    "css",
  ],
  civil: [
    "civil",
    "construction",
    "structural",
    "site engineer",
    "engineering",
  ],
  accounting: [
    "accountant",
    "accounting",
    "finance",
    "bookkeeping",
  ],
  design: [
    "graphic",
    "designer",
    "ui",
    "ux",
    "photoshop",
  ],
};

function getSearchTerms(search) {
  const query = search.toLowerCase().trim();

  if (!query) return [];

  const words = query.split(/\s+/).filter(Boolean);

  const related = Object.entries(jobKeywords)
    .filter(([category, keywords]) =>
      category === query ||
      keywords.some((keyword) => query.includes(keyword))
    )
    .flatMap(([, keywords]) => keywords);

  return [...new Set([query, ...words, ...related])];
}

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadJobs() {
      try {
        const data = await getJobs();

        if (active) {
          setJobs(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError("Could not load jobs. Please try again.");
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

  const shown = useMemo(() => {
    const terms = getSearchTerms(search);

    return jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company,
        job.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        terms.length === 0 ||
        terms.some((term) => searchableText.includes(term));

      const matchesLocation =
        !location.trim() ||
        String(job.location || "")
          .toLowerCase()
          .includes(location.toLowerCase().trim());

      return matchesSearch && matchesLocation;
    });
  }, [jobs, search, location]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* HEADER */}
        <section className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white sm:p-10">
          <div className="flex items-center gap-3">
            <BriefcaseBusiness size={30} />
            <h1 className="text-3xl font-extrabold">
              Find Your Dream Job
            </h1>
          </div>

          <p className="mt-3 text-blue-100">
            Discover opportunities posted by employers
            that match your skills and career interests.
          </p>
        </section>

        {/* SEARCH */}
        <section className="rounded-xl bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">

            <div>
              <label
                htmlFor="job-search"
                className="mb-2 block text-sm font-semibold"
              >
                Job Title or Skills
              </label>

              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  id="job-search"
                  type="search"
                  placeholder="Backend Developer, Civil Engineer..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="job-location"
                className="mb-2 block text-sm font-semibold"
              >
                Location
              </label>

              <div className="relative">
                <MapPin
                  size={19}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  id="job-location"
                  type="search"
                  placeholder="Kathmandu, Pokhara..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {(search || location) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setLocation("");
              }}
              className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </section>

        {/* RESULTS */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">
              Available Opportunities
            </h2>

            {!loading && !error && (
              <span className="text-sm text-slate-500">
                {shown.length} jobs found
              </span>
            )}
          </div>

          {loading && (
            <div className="flex items-center gap-2 py-10 text-slate-500">
              <RefreshCw className="animate-spin" size={20} />
              Loading jobs...
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">
              {error}
            </p>
          )}

          {!loading && !error && shown.length === 0 && (
            <div className="rounded-xl bg-white p-10 text-center shadow-sm">
              <Search size={40} className="mx-auto text-slate-400" />

              <h3 className="mt-4 text-lg font-bold">
                No matching jobs found
              </h3>

              <p className="mt-2 text-slate-500">
                Try another job title, skill, or location.
              </p>
            </div>
          )}

          {!loading && !error && shown.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              {shown.map((job) => (
                <article
                  key={job.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <h3 className="text-xl font-bold text-slate-900">
                    {job.title}
                  </h3>

                  <p className="mt-2 font-medium text-blue-600">
                    {job.company}
                  </p>

                  <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                    <MapPin size={16} />
                    {job.location || "Location not specified"}
                  </p>

                  <p className="mt-3 text-sm text-slate-600">
                    {job.salary || "Salary not specified"}
                  </p>

                  <p className="mt-4 line-clamp-3 text-sm text-slate-500">
                    {job.description || "No description available."}
                  </p>

                  <Link
                    to={`/jobs/${job.id}`}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                  >
                    View Job
                    <ArrowRight size={17} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
