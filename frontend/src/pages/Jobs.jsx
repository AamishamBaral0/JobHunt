import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../api/jobs";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Loading jobs…");

  useEffect(() => {
    getJobs()
      .then((data) => {
        setJobs(data);
        setStatus("");
      })
      .catch(() => setStatus("Could not load jobs. Refresh to try again."));

  }, []);

  const shown = jobs.filter((j) =>
    `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="page">
      <h1>Jobs</h1>
      <input
        aria-label="Search jobs"
        placeholder="Search by title, company or location"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {status && <p>{status}</p>}

      {!status && shown.length === 0 && <p>No jobs found.</p>}
      <ul>
        {shown.map((j) => (
          <li key={j.id}>
            <Link to={`/jobs/${j.id}`}>{j.title}</Link>
            <p>{j.company}, {j.location}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}