import { Routes, Route, Outlet } from "react-router-dom";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Public Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

// User Pages
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Applications from "./pages/Applications";

// Job Pages
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import JobForm from "./pages/JobForm";
import MyJobs from "./pages/MyJobs";

// Employer Pages
import EmployerApplicants from "./pages/EmployerApplicants";
import Candidates from "./pages/Candidates";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";

// Public Layout
function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>

      {/* ================= PUBLIC PAGES ================= */}

      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/terms" element={<Terms />} />

        {/* User Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Page Not Found */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* ================= DASHBOARD ================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute
            roles={["jobseeker", "employer"]}
            requirePicture
          >
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* ================= FIND JOBS ================= */}

      <Route
        path="/jobs"
        element={
          <ProtectedRoute roles={["jobseeker", "employer"]}>
            <Jobs />
          </ProtectedRoute>
        }
      />

      {/* ================= VIEW JOB DETAILS ================= */}

      <Route
        path="/jobs/:id"
        element={
          <ProtectedRoute roles={["jobseeker", "employer"]}>
            <JobDetails />
          </ProtectedRoute>
        }
      />

      {/* ================= EMPLOYER POST JOB ================= */}

      <Route
        path="/jobs/new"
        element={
          <ProtectedRoute roles={["employer"]}>
            <JobForm />
          </ProtectedRoute>
        }
      />

      {/* ================= EMPLOYER EDIT JOB ================= */}

      <Route
        path="/jobs/:id/edit"
        element={
          <ProtectedRoute roles={["employer", "admin"]}>
            <JobForm />
          </ProtectedRoute>
        }
      />

      {/* ================= EMPLOYER MANAGE JOBS ================= */}

      <Route
        path="/my-jobs"
        element={
          <ProtectedRoute roles={["employer"]}>
            <MyJobs />
          </ProtectedRoute>
        }
      />

      {/* ================= EMPLOYER VIEW APPLICANTS ================= */}

      <Route
        path="/my-jobs/:jobId/applicants"
        element={
          <ProtectedRoute roles={["employer"]}>
            <EmployerApplicants />
          </ProtectedRoute>
        }
      />

      {/* ================= EMPLOYER CANDIDATES ================= */}

      <Route
        path="/candidates"
        element={
          <ProtectedRoute roles={["employer"]}>
            <Candidates />
          </ProtectedRoute>
        }
      />

      {/* ================= JOBSEEKER APPLICATIONS ================= */}

      <Route
        path="/applications"
        element={
          <ProtectedRoute
            roles={["jobseeker"]}
            requirePicture
          >
            <Applications />
          </ProtectedRoute>
        }
      />

      {/* ================= ADMIN DASHBOARD ================= */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* ================= ADMIN USER MANAGEMENT ================= */}

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute roles={["admin"]}>
            <AdminUsers />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}