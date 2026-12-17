import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getMe } from "../api/auth";
import DashboardLayout from "../components/DashboardLayout";
import JobSeekerDashboard from "./Dashboard/JobSeekerDashboard";
import EmployerDashboard from "./Dashboard/EmployerDashboard";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getMe()
      .then((res) => setUser(res.data.user))
      .catch(() => setFailed(true));
  }, []);


  if (failed) return <Navigate to="/login" replace />;
  if (!user) return <p className="p-8 text-center text-slate-500">Loading...</p>;

  return (
    <DashboardLayout user={user}>
      {user.role === "employer" ? (
        <EmployerDashboard user={user} />
      ) : (
        <JobSeekerDashboard user={user} />
      )}
    </DashboardLayout>
  );
}