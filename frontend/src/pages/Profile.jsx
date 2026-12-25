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

  // Sprint 5: Edit profile states
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });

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
        throw new Error(data.message || "Upload failed");
      }

      setUser((previous) => ({ ...previous, ...data.user }));
      setSelectedFile(null);
      setMessage("Profile picture uploaded successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  }

  // Sprint 5: Update name and email
  async function handleSaveProfile(event) {
    event.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name || !email) {
      setMessage("Name and email are required.");
      return;
    }

    setSaving(true);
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

      setUser(data.user);
      setFormData({
        name: data.user.name,
        email: data.user.email,
      });

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (error) {
      setMessage(error.message);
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
    setMessage("");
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
                  onClick={() => {
                    setEditing(true);
                    setMessage("");
                  }}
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
                    disabled={saving}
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