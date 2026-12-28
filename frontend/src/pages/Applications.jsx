import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import {
  FileText,
  BriefcaseBusiness,
  Upload,
  Download,
  Eye,
  Trash2,
  Award,
  GraduationCap,
  RefreshCw,
} from "lucide-react";

export default function Applications() {
  const [jobApplications, setJobApplications] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [cvExists, setCvExists] = useState(false);

  const [title, setTitle] = useState("");
  const [documentType, setDocumentType] = useState("certificate");
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      client.get("/auth/me"),
      client.get("/documents"),
      client.get("/applications/mine"),
    ]);

    const [profileResult, documentsResult, applicationsResult] = results;
    const errors = [];

    if (profileResult.status === "fulfilled") {
      setCvExists(Boolean(profileResult.value.data.user?.cv_file));
    } else {
      errors.push("Could not load CV information.");
    }

    if (documentsResult.status === "fulfilled") {
      setDocuments(documentsResult.value.data.documents || []);
    } else {
      errors.push("Could not load documents.");
    }

    if (applicationsResult.status === "fulfilled") {
      setJobApplications(
        applicationsResult.value.data.applications || []
      );
    } else {
      errors.push("Could not load job applications.");
    }

    if (errors.length) {
      setError(errors.join(" "));
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function openFile(url, download = false, filename = "document") {
    setError("");

    try {
      const response = await client.get(url, {
        responseType: "blob",
      });

      const blobUrl = URL.createObjectURL(response.data);

      if (download) {
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        const newWindow = window.open(
          blobUrl,
          "_blank",
          "noopener,noreferrer"
        );

        if (!newWindow) {
          setError("Please allow pop-ups to view documents.");
        }
      }

      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch {
      setError("Unable to open the selected document.");
    }
  }

  async function handleUpload(event) {
    event.preventDefault();

    if (!title.trim() || !file) {
      setError("Please enter a title and select a file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Maximum file size is 5 MB.");
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, JPG, PNG and WEBP files are allowed.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("document_type", documentType);
      formData.append("document", file);

      await client.post("/documents", formData);

      setTitle("");
      setFile(null);
      setMessage("Document uploaded successfully!");

      const fileInput = document.getElementById("document-file");
      if (fileInput) fileInput.value = "";

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to upload document."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await client.delete(`/documents/${id}`);

      setMessage("Document deleted successfully!");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete document."
      );
    }
  }

  function statusColor(status) {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-700";
      case "Shortlisted":
        return "bg-blue-100 text-blue-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* PAGE HEADER */}
        <section className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white sm:p-10">
          <h1 className="text-3xl font-extrabold">
            My Applications & Documents
          </h1>

          <p className="mt-3 text-blue-100">
            Track your job applications and manage your CV,
            certificates, and achievements.
          </p>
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

        {/* JOB APPLICATIONS */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <BriefcaseBusiness className="text-blue-600" />
            <h2 className="text-xl font-bold">
              My Job Applications
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 text-slate-500">
              <RefreshCw size={18} className="animate-spin" />
              Loading applications...
            </div>
          ) : jobApplications.length === 0 ? (
            <div className="rounded-lg bg-slate-50 p-6 text-center">
              <p className="text-slate-500">
                You haven't applied for any jobs yet.
              </p>

              <Link
                to="/jobs"
                className="mt-3 inline-block font-semibold text-blue-600"
              >
                Explore Available Jobs
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {jobApplications.map((application) => (
                <article
                  key={application.id}
                  className="rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {application.title}
                      </h3>

                      <p className="mt-1 text-blue-600">
                        {application.company}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {application.location}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-sm font-semibold ${statusColor(
                        application.status
                      )}`}
                    >
                      {application.status}
                    </span>
                  </div>

                  <p className="mt-4 text-sm text-slate-500">
                    Applied on:{" "}
                    {new Date(
                      application.applied_at
                    ).toLocaleDateString()}
                  </p>

                  <Link
                    to={`/jobs/${application.job_id}`}
                    className="mt-3 inline-block font-semibold text-blue-600"
                  >
                    View Job Details
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* MY CV */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <FileText className="text-blue-600" />
            <h2 className="text-xl font-bold">My CV</h2>
          </div>

          {loading ? (
            <p className="text-slate-500">Loading CV...</p>
          ) : cvExists ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openFile("/auth/my-cv")}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                <Eye size={17} />
                View CV
              </button>

              <button
                type="button"
                onClick={() =>
                  openFile("/auth/my-cv", true, "My-CV.pdf")
                }
                className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white"
              >
                <Download size={17} />
                Download CV
              </button>
            </div>
          ) : (
            <p className="text-slate-500">
              No CV uploaded yet.
            </p>
          )}

          <Link
            to="/profile"
            className="mt-4 inline-block font-semibold text-blue-600"
          >
            Upload or Replace CV from My Profile
          </Link>
        </section>

        {/* UPLOAD DOCUMENT */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Upload className="text-blue-600" />
            <h2 className="text-xl font-bold">
              Upload Certificate or Achievement
            </h2>
          </div>

          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label
                htmlFor="document-title"
                className="mb-2 block font-semibold"
              >
                Document Title
              </label>

              <input
                id="document-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={255}
                required
                placeholder="Example: React Development Certificate"
                className="w-full rounded-lg border border-slate-300 p-3"
              />
            </div>

            <div>
              <label
                htmlFor="document-type"
                className="mb-2 block font-semibold"
              >
                Document Type
              </label>

              <select
                id="document-type"
                value={documentType}
                onChange={(event) =>
                  setDocumentType(event.target.value)
                }
                className="w-full rounded-lg border border-slate-300 p-3"
              >
                <option value="certificate">Certificate</option>
                <option value="achievement">Achievement</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="document-file"
                className="mb-2 block font-semibold"
              >
                Select Document
              </label>

              <input
                id="document-file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(event) =>
                  setFile(event.target.files?.[0] || null)
                }
                required
                className="w-full rounded-lg border border-slate-300 p-3"
              />

              <p className="mt-2 text-sm text-slate-500">
                PDF, JPG, PNG, or WEBP. Maximum 5 MB.
              </p>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
            >
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload Document"}
            </button>
          </form>
        </section>

        {/* CERTIFICATES & ACHIEVEMENTS */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            My Certificates & Achievements
          </h2>

          {loading ? (
            <p className="text-slate-500">Loading documents...</p>
          ) : documents.length === 0 ? (
            <p className="text-slate-500">
              No certificates or achievements uploaded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {documents.map((doc) => (
                <article
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-5"
                >
                  <div className="flex items-center gap-3">
                    {doc.document_type === "certificate" ? (
                      <GraduationCap className="text-blue-600" />
                    ) : (
                      <Award className="text-yellow-600" />
                    )}

                    <div>
                      <h3 className="font-bold">{doc.title}</h3>

                      <p className="text-sm capitalize text-slate-500">
                        {doc.document_type}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        openFile(`/documents/${doc.id}/file`)
                      }
                      className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-white"
                    >
                      <Eye size={16} />
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openFile(
                          `/documents/${doc.id}/file?download=true`,
                          true,
                          `document-${doc.id}`
                        )
                      }
                      className="flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-white"
                    >
                      <Download size={16} />
                      Download
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(doc.id)}
                      className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-white"
                    >
                      <Trash2 size={16} />
                      Delete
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