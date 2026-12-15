import { Navigate, useLocation } from "react-router-dom";

// Change this if your login stores the user somewhere else
export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export default function ProtectedRoute({ roles, children }) {
  const location = useLocation();
  const user = getUser();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}