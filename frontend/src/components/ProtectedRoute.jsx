import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

const API_URL = "http://localhost:8000";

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
            setLoading(false);
          }
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to verify your account.");
        }

        const data = await response.json();

        if (active) {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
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

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-600">
        Checking your account...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-700" role="alert">
        {error}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  if (
    requirePicture &&
    user.role !== "admin" &&
    !user.profile_picture
  ) {
    return <Navigate to="/profile" replace />;
  }

  return children;
}