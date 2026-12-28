import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import client from "../api/client";

export default function EmployerApplicants() {
  const { jobId } = useParams();

  const [applicants, setApplicants] = useState([]);
  const [job, setJob] = useState(null);
  const [documents, setDocuments] = useState({});
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .get(`/applications/jobs/${jobId}/applicants`)
      .then((response) => {
        setJob(response.data.job);
        setApplicants(response.data.applicants);
      })
      .catch(() => setError("Unable to load applicants"));
  }, [jobId]);

  async function openPrivateFile(url) {
    try {
      const response = await client.get(url, {
        responseType: "blob",
      });

      const blobUrl = URL.createObjectURL(response.data);
      window.open(blobUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      setError("Unable to open file");
    }
  }

  async function loadDocuments(applicationId) {
    try {
      const response = await client.get(
        `/applications/${applicationId}/documents`
      );

      setDocuments((previous) => ({
        ...previous,
        [applicationId]: response.data.documents,
      }));
    } catch {
      setError("Unable to load documents");
    }
  }

  async function updateStatus(applicationId, status) {
    try {
      await client.patch(`/applications/${applicationId}/status`, {
        status,
      });

      setApplicants((previous) =>
        previous.map((applicant) =>
          applicant.id === applicationId
            ? { ...applicant, status }
            : applicant
        )
      );
    } catch {
      setError("Unable to update application status");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">
          Applicants {job ? `for ${job.title}` : ""}
        </h1>

        {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}

        {applicants.length === 0 && (
          <p className="mt-6">No applicants found.</p>
        )}

        <div className="mt-6 space-y-5">
          {applicants.map((applicant) => (
            <section
              key={applicant.id}
              className="rounded-xl bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold">{applicant.name}</h2>
              <p>{applicant.email}</p>
              <p className="mt-2">Status: {applicant.status}</p>

              {applicant.has_cv && (
                <button
                  onClick={() =>
                    openPrivateFile(`/applications/${applicant.id}/cv`)
                  }
                  className="mt-4 rounded bg-blue-600 px-4 py-2 text-white"
                >
                  View CV
                </button>
              )}

              <button
                onClick={() => loadDocuments(applicant.id)}
                className="ml-2 mt-4 rounded bg-indigo-600 px-4 py-2 text-white"
              >
                View Certificates & Achievements
              </button>

              {documents[applicant.id]?.map((doc) => (
                <div key={doc.id} className="mt-3">
                  <button
                    className="text-blue-600 underline"
                    onClick={() =>
                      openPrivateFile(
                        `/applications/${applicant.id}/documents/${doc.id}/file`
                      )
                    }
                  >
                    {doc.title} ({doc.document_type})
                  </button>
                </div>
              ))}

              <div className="mt-5">
                <label className="mr-3 font-semibold">Application Status</label>

                <select
                  value={applicant.status}
                  onChange={(event) =>
                    updateStatus(applicant.id, event.target.value)
                  }
                  className="rounded border p-2"
                >
                  <option>Pending</option>
                  <option>Shortlisted</option>
                  <option>Accepted</option>
                  <option>Rejected</option>
                </select>
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}