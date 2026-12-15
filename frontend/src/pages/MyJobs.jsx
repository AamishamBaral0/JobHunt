import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deleteJob, getJobs } from "../api/jobs";
import { getUser } from "../components/ProtectedRoute";

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = getUser();
    getJobs()
      .then((all) =>
        // Admins manage every job; employers only their own
        setJobs(user.role === "admin" ? all : all.filter((j) => j.created_by === user.id))
      )

      .catch(() => setError("Could not load your jobs."));
  }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this job?")) return;
    try {
      await deleteJob(id);
      setJobs((current) => current.filter((j) => j.id !== id));
    } catch {
      setError("Could not delete the job.");
    }
  };

  return (
    <main className="page">
      <h1>My jobs</h1>

      <Link to="/jobs/new">Post a job</Link>
      {error && <p role="alert">{error}</p>}
      {!error && jobs.length === 0 && <p>No jobs to show.</p>}
      <ul>
        {jobs.map((j) => (
          <li key={j.id}>
            <Link to={`/jobs/${j.id}`}>{j.title}</Link>{" "}
            <Link to={`/jobs/${j.id}/edit`}>Edit</Link>{" "}
            <button onClick={() => remove(j.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}