import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getJob } from "../api/jobs";

export default function JobDetails() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setJob(null);
    setError("");
    getJob(id)
      .then(setJob)
      .catch(() => setError("Could not load this job."));
  }, [id]);


  if (error) return <main className="page"><p>{error}</p><Link to="/jobs">Back to jobs</Link></main>;
  if (!job) return <main className="page"><p>Loading job…</p></main>;

  return (
    <main className="page">
      <h1>{job.title}</h1>
      <p>{job.company}, {job.location}</p>
      {job.salary && <p>Salary: {job.salary}</p>}
      <p>{job.description}</p>
      <Link to="/jobs">Back to jobs</Link>
    </main>
  );
}