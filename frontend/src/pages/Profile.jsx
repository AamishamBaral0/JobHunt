import { useEffect, useState } from "react";
import "./Profile.css";

const API_URL = "http://localhost:8000";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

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
      } catch (error) {
        setMessage(error.message);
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

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please select a JPG, PNG, or WEBP image.");
      setSelectedFile(null);
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Image must be smaller than 2 MB.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setMessage("");
  }

  async function handleUpload(event) {
    event.preventDefault();

    if (!selectedFile) {
      setMessage("Please select a profile picture.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("profile_picture", selectedFile);

      const response = await fetch(
        `${API_URL}/api/auth/upload-profile-picture`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed");
      }

      setUser(data.user);
      setSelectedFile(null);
      setMessage("Profile picture uploaded successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return <p className="profile-status">Loading profile...</p>;
  }

  if (!user) {
    return (
      <main className="profile-status">
        <h2>Unable to load profile</h2>
        <p>{message || "Please log in to view your profile."}</p>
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
          <p>Manage your personal information and profile picture.</p>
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

              {message && (
                <p className="profile-message" role="status">
                  {message}
                </p>
              )}
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}