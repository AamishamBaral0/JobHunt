import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

const API_URL = "http://localhost:8000";

// Get user information from local storage
export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export default function ProtectedRoute({
  roles,
  requirePicture = false,
  children,
}) {
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkUser() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });

        if (response.status === 401) {
          if (active) {
            setUser(null);
            localStorage.removeItem("user");
          }
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to verify your account.");
        }

        const data = await response.json();

        if (active) {
          setUser(data.user);
          localStorage.setItem(
            "user",
            JSON.stringify(data.user)
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    checkUser();

    return () => {
      active = false;
    };
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-600">
        Checking your account...
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div
        className="p-8 text-center text-red-700"
        role="alert"
      >
        {error}
      </div>
    );
  }

  // Redirect unauthenticated users
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Check role permissions
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // Only jobseekers require a profile picture
  if (
    requirePicture &&
    user.role === "jobseeker" &&
    !user.profile_picture
  ) {
    return <Navigate to="/profile" replace />;
  }

  // Allow access
  return children;
}
