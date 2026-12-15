import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createJob, getJob, updateJob } from "../api/jobs";

const empty = { title: "", company: "", location: "", salary: "", description: "" };
const required = ["title", "company", "location", "description"];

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
    if (!id) return setBusy(false);
    setBusy(true);
    getJob(id)
      .then((job) =>
        setForm(Object.fromEntries(Object.keys(empty).map((k) => [k, job[k] ?? ""])))
      )
      .catch(() => {
        setLoadFailed(true);
        setError("Could not load this job.");
      })
      .finally(() => setBusy(false));
  }, [id]);


  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (required.some((k) => !String(form[k]).trim())) {
      return setError("Fill in title, company, location and description.");
    }
    setBusy(true);
    try {
      await (id ? updateJob(id, form) : createJob(form));
      navigate("/my-jobs");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the job.");
      setBusy(false);
    }
  };


  return (
    <main className="page">
      <h1>{id ? "Edit job" : "Post a job"}</h1>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={submit}>
        {Object.keys(empty).map((name) => {
          const Field = name === "description" ? "textarea" : "input";
          return (
            <label key={name}>
              {name[0].toUpperCase() + name.slice(1)}
              <Field name={name} value={form[name]} onChange={change} required={required.includes(name)} />
            </label>
          );
        })}
        <button disabled={busy || loadFailed}>{id ? "Save changes" : "Post job"}</button>

      </form>
    </main>
  );
}