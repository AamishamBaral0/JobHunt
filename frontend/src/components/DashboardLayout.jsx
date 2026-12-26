import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  FileText,
  TrendingUp,
  ClipboardCheck,
  User,
  LogOut,
  Bell,
  PlusSquare,
  Briefcase,
  CalendarDays,
  Users,
  Building2,
  Menu,
  X,
} from "lucide-react";

import { logoutUser } from "../api/auth";

const API_URL = "http://localhost:8000";

const MENUS = {
  jobseeker: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/jobs", label: "Find Jobs", icon: Search },
    { to: "/applications", label: "My Applications", icon: FileText },
    { to: "/career", label: "Career Development", icon: TrendingUp },
    { to: "/assessments", label: "Assessments", icon: ClipboardCheck },
    { to: "/profile", label: "My Profile", icon: User },
  ],
  employer: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/jobs/new", label: "Post a Job", icon: PlusSquare },
    { to: "/my-jobs", label: "Manage Jobs", icon: Briefcase },
    { to: "/applications", label: "Applications", icon: FileText },
    { to: "/interviews", label: "Interviews", icon: CalendarDays },
    { to: "/candidates", label: "Candidates", icon: Users },
    { to: "/company", label: "Company Profile", icon: Building2 },
    { to: "/profile", label: "My Profile", icon: User },
  ],
};

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
    isActive
      ? "bg-blue-50 font-semibold text-blue-700"
      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
  }`;

function ProfileAvatar({ user }) {
  const [imageError, setImageError] = useState(false);

  const imageUrl = user?.profile_picture
    ? `${API_URL}${user.profile_picture}`
    : null;

  useEffect(() => {
    setImageError(false);
  }, [imageUrl]);

  if (imageUrl && !imageError) {
    return (
      <img
        src={imageUrl}
        alt={`${user?.name || "User"} profile`}
        className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
        onError={() => setImageError(true)}
      />
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
      {user?.name?.charAt(0).toUpperCase() || "U"}
    </div>
  );
}

export default function DashboardLayout({ user, children }) {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState(user);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    setCurrentUser(user);
  }, [user]);

  useEffect(() => {
    let active = true;

    async function fetchUser() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (active && data.success && data.user) {
          setCurrentUser(data.user);
        }
      } catch (error) {
        console.error("Failed to load dashboard user:", error);
      }
    }

    fetchUser();

    return () => {
      active = false;
    };
  }, []);

  const menu = MENUS[currentUser?.role] ?? MENUS.jobseeker;

  const handleLogout = async () => {
    setLogoutError("");

    try {
      await logoutUser();
      localStorage.removeItem("user");
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(
        error.response?.data?.message ||
          "Unable to log out. Please try again."
      );
    }
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen w-full bg-slate-50 lg:flex">
      {/* MOBILE HEADER */}
      <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open dashboard menu"
          aria-expanded={mobileMenuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700"
        >
          <Menu size={22} />
        </button>

        <span className="text-xl font-extrabold text-blue-600">
          JobHunt
        </span>

        <ProfileAvatar user={currentUser} />
      </header>

      {/* MOBILE BACKDROP */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close dashboard menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(85vw,300px)] flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:translate-x-0 lg:shadow-none ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
          <NavLink
            to="/dashboard"
            onClick={closeMobileMenu}
            className="text-xl font-extrabold text-blue-700"
          >
            JobHunt
          </NavLink>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close dashboard menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav
          aria-label="Dashboard navigation"
          className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4"
        >
          {menu.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              onClick={closeMobileMenu}
              className={linkClass}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <ProfileAvatar user={currentUser} />

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {currentUser?.name || "User"}
              </p>

              <p className="truncate text-xs capitalize text-slate-500">
                {currentUser?.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut size={18} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="min-w-0 flex-1">
        {/* DESKTOP HEADER */}
        <header className="hidden h-16 items-center justify-between border-b border-slate-200 bg-white px-6 lg:flex">
          <h1 className="text-lg font-semibold text-slate-900">
            Dashboard
          </h1>

          <div className="flex items-center gap-4">
            <Bell
              size={20}
              className="text-slate-500"
              aria-hidden="true"
            />

            <ProfileAvatar user={currentUser} />
          </div>
        </header>

        <main className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
          {logoutError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {logoutError}
            </p>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}