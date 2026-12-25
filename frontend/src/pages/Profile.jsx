import { useEffect, useState } from "react";
import "./Profile.css";

const API_URL = "http://localhost:8000";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Profile picture
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);

  // Edit profile
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

  // CV upload
  const [selectedCV, setSelectedCV] = useState(null);
  const [uploadingCV, setUploadingCV] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load profile");
        }

        setUser(data.user);
        setFormData({
          name: data.user.name || "",
          email: data.user.email || "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG, and WEBP images are allowed.");
      setSelectedFile(null);
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Profile picture must be smaller than 2 MB.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setError("");
    setMessage("");
  }

  async function handleUpload(event) {
    event.preventDefault();

    if (!selectedFile) return;

    setUploading(true);
    setError("");
    setMessage("");

    try {
      const uploadData = new FormData();
      uploadData.append("profile_picture", selectedFile);

      const response = await fetch(
        `${API_URL}/api/auth/upload-profile-picture`,
        {
          method: "POST",
          credentials: "include",
          body: uploadData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Image upload failed");
      }

      setUser((previous) => ({
        ...previous,
        ...data.user,
      }));

      setSelectedFile(null);
      setMessage("Profile picture uploaded successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProfile(event) {
    event.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name || !email) {
      setError("Name and email are required.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/profile`, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile");
      }

      setUser((previous) => ({
        ...previous,
        ...data.user,
      }));

      setFormData({
        name: data.user.name,
        email: data.user.email,
      });

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setFormData({
      name: user.name,
      email: user.email,
    });

    setEditing(false);
    setError("");
  }

  function handleCVChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Only PDF CV files are allowed.");
      setSelectedCV(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("CV must be smaller than 5 MB.");
      setSelectedCV(null);
      return;
    }

    setSelectedCV(file);
    setError("");
    setMessage("");
  }

  async function handleCVUpload(event) {
    event.preventDefault();

    if (!selectedCV) {
      setError("Please select a PDF CV.");
      return;
    }

    setUploadingCV(true);
    setError("");
    setMessage("");

    try {
      const uploadData = new FormData();
      uploadData.append("cv_file", selectedCV);

      const response = await fetch(`${API_URL}/api/auth/upload-cv`, {
        method: "POST",
        credentials: "include",
        body: uploadData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "CV upload failed");
      }

      setUser((previous) => ({
        ...previous,
        ...data.user,
      }));

      setSelectedCV(null);
      setMessage("CV uploaded successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingCV(false);
    }
  }

  async function handleViewCV() {
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/auth/my-cv`, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Unable to open CV");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      window.open(url, "_blank", "noopener,noreferrer");

      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) {
    return <p className="profile-status">Loading profile...</p>;
  }

  if (!user) {
    return (
      <main className="profile-status">
        <h2>Unable to load profile</h2>
        <p>{error || "Please log in to view your profile."}</p>
      </main>
    );
  }

  const pictureUrl = user.profile_picture
    ? `${API_URL}${user.profile_picture}`
    : "";

  return (
    <main className="profile-page">
      <div className="profile-container">
        <div className="profile-heading">
          <span className="profile-label">JOBHUNT / MY ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and uploaded documents.</p>
        </div>

        <section className="profile-card">
          <div className="profile-avatar-section">
            {preview || pictureUrl ? (
              <img
                className="profile-avatar"
                src={preview || pictureUrl}
                alt="Profile"
              />
            ) : (
              <div className="profile-avatar-placeholder">
                {user.name?.charAt(0).toUpperCase() || "U"}
              </div>
            )}

            <h2>{user.name}</h2>
            <span className="profile-role">{user.role}</span>
          </div>

          <div className="profile-details">
            <h3>Personal Information</h3>

            {!editing ? (
              <>
                <div className="profile-field">
                  <label>Full Name</label>
                  <p>{user.name}</p>
                </div>

                <div className="profile-field">
                  <label>Email Address</label>
                  <p>{user.email}</p>
                </div>

                <div className="profile-field">
                  <label>Account Type</label>
                  <p>{user.role}</p>
                </div>

                <button
                  type="button"
                  className="profile-upload-button"
                  onClick={() => setEditing(true)}
                >
                  Edit Profile
                </button>
              </>
            ) : (
              <form onSubmit={handleSaveProfile}>
                <div className="profile-field">
                  <label htmlFor="profile-name">Full Name</label>
                  <input
                    id="profile-name"
                    type="text"
                    value={formData.name}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        name: event.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="profile-email">Email Address</label>
                  <input
                    id="profile-email"
                    type="email"
                    value={formData.email}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        email: event.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="profile-edit-actions">
                  <button
                    type="submit"
                    className="profile-upload-button"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <form onSubmit={handleUpload} className="profile-upload-form">
              <h3>Profile Picture</h3>

              <p className="upload-hint">
                JPG, PNG, or WEBP. Maximum size: 2 MB.
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
              />

              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="profile-upload-button"
              >
                {uploading ? "Uploading..." : "Upload Picture"}
              </button>
            </form>

            {user.role === "jobseeker" && (
              <form onSubmit={handleCVUpload} className="profile-upload-form">
                <h3>My CV / Resume</h3>

                <p className="upload-hint">
                  Upload your CV in PDF format. Maximum size: 5 MB.
                </p>

                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleCVChange}
                />

                <div className="profile-edit-actions">
                  <button
                    type="submit"
                    disabled={uploadingCV || !selectedCV}
                    className="profile-upload-button"
                  >
                    {uploadingCV ? "Uploading..." : "Upload CV"}
                  </button>

                  {user.cv_file && (
                    <button
                      type="button"
                      onClick={handleViewCV}
                      className="profile-cancel-button"
                    >
                      View My CV
                    </button>
                  )}
                </div>
              </form>
            )}

            {error && (
              <p className="profile-message" role="alert">
                {error}
              </p>
            )}

            {message && (
              <p className="profile-message" role="status">
                {message}
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}