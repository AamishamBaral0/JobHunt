import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, BriefcaseBusiness } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="relative z-50 w-full border-b border-slate-100 bg-white">
      <nav
        className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 py-4 sm:px-8 lg:px-14"
        aria-label="Main navigation"
      >
        {/* LOGO */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-blue-600 sm:text-2xl"
        >
          <BriefcaseBusiness size={25} aria-hidden="true" />
          JobHunt
        </Link>

        {/* DESKTOP LINKS */}
        <div className="hidden items-center gap-4 sm:flex">
          <Link
            to="/login"
            className={`rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
              location.pathname === "/login"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-700 hover:bg-slate-50 hover:text-blue-600"
            }`}
          >
            Login
          </Link>

          <Link
            to="/register"
            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Register
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 sm:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-lg sm:hidden"
        >
          <div className="flex flex-col gap-3">
            <Link
              to="/login"
              onClick={closeMenu}
              className="rounded-lg px-4 py-3 text-center font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
            >
              Login
            </Link>

            <Link
              to="/register"
              onClick={closeMenu}
              className="rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white hover:bg-blue-700"
            >
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}