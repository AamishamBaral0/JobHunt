import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getMe } from "../api/auth";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getMe()
      .then((res) => setUser(res.data.user))
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <Navigate to="/login" replace />;
  if (!user) return <p>Loading...</p>;


  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h1>Welcome, {user.name}</h1>
      <p>Role: {user.role}</p>
      <p>Account created: {new Date(user.created_at).toLocaleString()}</p>
    </div>
  );
}