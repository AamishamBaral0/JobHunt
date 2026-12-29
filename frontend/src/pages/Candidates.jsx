import { useEffect, useState } from "react";
import { Users, Search, FileText, Eye } from "lucide-react";

const API_URL = "http://localhost:8000";

export default function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);

  useEffect(() => {
    async function loadCandidates() {
      try {
        const response = await fetch(
          `${API_URL}/api/applications/employer/candidates`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load candidates");
        }

        setCandidates(data.candidates || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCandidates();
  }, []);

  const filteredCandidates = candidates.filter((candidate) => {
    const query = search.toLowerCase();

    return (
      candidate.name?.toLowerCase().includes(query) ||
      candidate.email?.toLowerCase().includes(query) ||
      candidate.job_title?.toLowerCase().includes(query)
    );
  });

  async function viewApplication(candidate) {
    setSelectedCandidate(candidate);
    setDocuments([]);
    setDocumentsLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/applications/${candidate.id}/documents`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load documents");
      }

      setDocuments(data.documents || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setDocumentsLoading(false);
    }
  }

  async function openPrivateFile(url) {
    try {
      const response = await fetch(url, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to open file");
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const newTab = window.open(objectUrl, "_blank");

      if (!newTab) {
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = "applicant-document";
        link.click();
      }

      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      <h1 className="text-3xl font-bold text-gray-900">
        Applied Candidates
      </h1>

      <p className="mt-2 text-gray-600">
        View candidates who applied for your job postings.
      </p>

      {/* SUMMARY */}
      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <Users className="text-blue-600" size={32} />

          <div>
            <p className="text-gray-500">
              Total Applications
            </p>

            <h2 className="text-3xl font-bold">
              {candidates.length}
            </h2>
          </div>
        </div>
      </div>

      {/* SEARCH */}
      <div className="mt-6 flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
        <Search size={20} className="text-gray-400" />

        <input
          type="text"
          placeholder="Search by name, email or job title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none"
        />
      </div>

      {/* ERRORS */}
      {error && (
        <p role="alert" className="mt-4 text-red-600">
          {error}
        </p>
      )}

      {/* LOADING */}
      {loading && (
        <p className="mt-6 text-gray-500">
          Loading candidates...
        </p>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && filteredCandidates.length === 0 && (
        <div className="mt-6 rounded-xl bg-white p-10 text-center shadow-sm">
          <Users size={44} className="mx-auto text-gray-300" />

          <h2 className="mt-4 text-xl font-semibold">
            {search ? "No matching candidates" : "No candidates yet"}
          </h2>

          <p className="mt-2 text-gray-500">
            {search
              ? "Try another search."
              : "Applications will appear here when job seekers apply for your jobs."}
          </p>
        </div>
      )}

      {/* CANDIDATES */}
      {!loading && (
        <div className="mt-6 space-y-4">
          {filteredCandidates.map((candidate) => (
            <div
              key={candidate.id}
              className="rounded-xl border bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-4">
                  {candidate.profile_picture ? (
                    <img
                      src={`${API_URL}/uploads/${candidate.profile_picture}`}
                      alt={candidate.name}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
                      {candidate.name?.charAt(0)?.toUpperCase()}
                    </div>
                  )}

                  <div>
                    <h3 className="text-lg font-semibold">
                      {candidate.name}
                    </h3>

                    <p className="text-sm text-gray-600">
                      {candidate.email}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Applied for: {candidate.job_title}
                    </p>

                    <p className="mt-1 text-sm text-blue-600">
                      Status: {candidate.status}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => viewApplication(candidate)}
                  className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  <Eye size={18} />
                  View Application
                </button>

              </div>
            </div>
          ))}
        </div>
      )}

      {/* APPLICATION DETAILS */}
      {selectedCandidate && (
        <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">

          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold">
              Candidate Application
            </h2>

            <button
              type="button"
              onClick={() => setSelectedCandidate(null)}
              className="rounded-lg border px-4 py-2"
            >
              Close
            </button>
          </div>

          <div className="mt-5 space-y-2">
            <p><strong>Name:</strong> {selectedCandidate.name}</p>
            <p><strong>Email:</strong> {selectedCandidate.email}</p>
            <p><strong>Job:</strong> {selectedCandidate.job_title}</p>
            <p><strong>Company:</strong> {selectedCandidate.company}</p>
            <p><strong>Status:</strong> {selectedCandidate.status}</p>
            <p>
              <strong>Applied:</strong>{" "}
              {new Date(selectedCandidate.applied_at).toLocaleDateString()}
            </p>
          </div>

          {/* CV */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold">
              Candidate CV
            </h3>

            {selectedCandidate.has_cv ? (
              <button
                type="button"
                onClick={() =>
                  openPrivateFile(
                    `${API_URL}/api/applications/${selectedCandidate.id}/cv`
                  )
                }
                className="mt-3 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                <FileText size={18} />
                View CV
              </button>
            ) : (
              <p className="mt-2 text-gray-500">
                No CV available.
              </p>
            )}
          </div>

          {/* DOCUMENTS */}
          <div className="mt-6">
            <h3 className="text-lg font-semibold">
              Certificates and Documents
            </h3>

            {documentsLoading ? (
              <p className="mt-2 text-gray-500">
                Loading documents...
              </p>
            ) : documents.length === 0 ? (
              <p className="mt-2 text-gray-500">
                No documents available.
              </p>
            ) : (
              <div className="mt-3 space-y-3">
                {documents.map((document) => (
                  <div
                    key={document.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium">{document.title}</p>
                      <p className="text-sm text-gray-500">
                        {document.document_type}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        openPrivateFile(
                          `${API_URL}/api/applications/${selectedCandidate.id}/documents/${document.id}/file`
                        )
                      }
                      className="rounded-lg bg-gray-100 px-4 py-2 text-blue-600 hover:bg-gray-200"
                    >
                      View Document
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
            Interview scheduling will be added in the Interviews section.
          </div>

        </div>
      )}

    </div>
  );
}