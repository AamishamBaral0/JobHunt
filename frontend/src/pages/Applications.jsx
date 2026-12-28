import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";

export default function Applications() {
  const [documents, setDocuments] = useState([]);
  const [cvExists, setCvExists] = useState(false);
  const [title, setTitle] = useState("");
  const [documentType, setDocumentType] = useState("certificate");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadDocuments() {
    setLoading(true);
    setError("");

    try {
      const [profileResponse, documentsResponse] =
        await Promise.all([
          client.get("/auth/me"),
          client.get("/documents"),
        ]);

      setCvExists(Boolean(profileResponse.data.user?.cv_file));
      setDocuments(documentsResponse.data.documents || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load documents"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  async function openFile(url, download = false) {
    setError("");

    try {
      const response = await client.get(url, {
        responseType: "blob",
      });

      const blobUrl = URL.createObjectURL(response.data);

      if (download) {
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = "JobHunt-document";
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
          setError("Please allow pop-ups to view the document.");
        }
      }

      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch (err) {
      setError("Unable to open document.");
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

      formData.append("title", title);
      formData.append("document_type", documentType);
      formData.append("document", file);

      await client.post("/documents", formData);

      setMessage("Document uploaded successfully!");
      setTitle("");
      setFile(null);

      const input = document.getElementById("document-file");
      if (input) input.value = "";

      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Document upload failed"
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this document?")) return;

    try {
      await client.delete(`/documents/${id}`);
      setMessage("Document deleted successfully!");
      await loadDocuments();
    } catch (err) {
      setError("Unable to delete document.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-6">

        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            My Applications & Documents
          </h1>

          <p className="mt-2 text-slate-600">
            Manage your CV, certificates and achievements.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        {/* CV SECTION */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">📄 My CV</h2>

          {loading ? (
            <p className="mt-3">Loading...</p>
          ) : cvExists ? (
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => openFile("/auth/my-cv")}
                className="rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                View CV
              </button>

              <button
                onClick={() => openFile("/auth/my-cv", true)}
                className="rounded-lg bg-green-600 px-4 py-2 text-white"
              >
                Download CV
              </button>
            </div>
          ) : (
            <p className="mt-3 text-slate-500">
              No CV uploaded yet.
            </p>
          )}

          <Link
            to="/profile"
            className="mt-4 inline-block text-blue-600 underline"
          >
            Upload or replace CV from My Profile
          </Link>
        </section>

        {/* UPLOAD SECTION */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            Upload Certificate or Achievement
          </h2>

          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="mb-1 block font-medium">
                Document Title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                required
                className="w-full rounded-lg border p-3"
                placeholder="Example: React Certificate"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">
                Document Type
              </label>

              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full rounded-lg border p-3"
              >
                <option value="certificate">Certificate</option>
                <option value="achievement">Achievement</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block font-medium">
                Select File
              </label>

              <input
                id="document-file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                required
                className="w-full rounded-lg border p-3"
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload Document"}
            </button>
          </form>
        </section>

        {/* DOCUMENT LIST */}
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">
            My Certificates & Achievements
          </h2>

          {loading ? (
            <p>Loading documents...</p>
          ) : documents.length === 0 ? (
            <p className="text-slate-500">
              No certificates or achievements uploaded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                >
                  <div>
                    <h3 className="font-semibold">{doc.title}</h3>
                    <p className="text-sm capitalize text-slate-500">
                      {doc.document_type}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() =>
                        openFile(`/documents/${doc.id}/file`)
                      }
                      className="rounded bg-blue-600 px-3 py-2 text-white"
                    >
                      View
                    </button>

                    <button
                      onClick={() =>
                        openFile(
                          `/documents/${doc.id}/file?download=true`,
                          true
                        )
                      }
                      className="rounded bg-green-600 px-3 py-2 text-white"
                    >
                      Download
                    </button>

                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="rounded bg-red-600 px-3 py-2 text-white"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}