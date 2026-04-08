import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user?.role === "super_admin";
  const isDoctor = user?.role === "doctor";
  const [menuOpen, setMenuOpen] = useState(false);

  // Close drawer whenever route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const navClassName = ({ isActive }) =>
    `block w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition text-left md:inline md:w-auto md:rounded-full ${
      isActive
        ? "bg-slate-900 text-white"
        : "bg-white/60 text-slate-700 hover:bg-white"
    }`;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const links = isAdmin ? (
    <>
      <NavLink to="/admin/dashboard" className={navClassName}>Admin Dashboard</NavLink>
      <NavLink to="/admin/patients" className={navClassName}>Patients</NavLink>
      <NavLink to="/admin/appointments" className={navClassName}>Appointments</NavLink>
      <NavLink to="/admin/doctors" className={navClassName}>Doctors</NavLink>
    </>
  ) : isDoctor ? (
    <>
      <NavLink to="/doctor/dashboard" className={navClassName}>Doctor Dashboard</NavLink>
      <NavLink to="/doctor/appointments" className={navClassName}>Manage Appointments</NavLink>
      <NavLink to="/chat" className={navClassName}>Chat</NavLink>
    </>
  ) : (
    <>
      <NavLink to="/dashboard" className={navClassName}>Dashboard</NavLink>
      <NavLink to="/medications" className={navClassName}>Medications</NavLink>
      <NavLink to="/chat" className={navClassName}>Chat</NavLink>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="min-w-0">
          <p className="font-display text-lg font-bold text-slate-900 sm:text-xl truncate">MediMate Assistant</p>
          <p className="hidden text-xs text-slate-500 sm:block">
            Welcome, {user?.name || "Patient"} {isAdmin ? "(Super Admin)" : isDoctor ? "(Doctor)" : "(Patient)"}
          </p>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2 flex-wrap">
          {links}
          <NotificationBell />
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            Logout
          </button>
        </nav>

        {/* Mobile right side: bell + hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <NotificationBell />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50"
          >
            {menuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-slate-100 bg-white/95 px-4 pb-4 pt-2 md:hidden">
          <p className="mb-3 text-xs text-slate-500">
            {user?.name || "User"} &bull; {isAdmin ? "Super Admin" : isDoctor ? "Doctor" : "Patient"}
          </p>
          <nav className="flex flex-col gap-1.5">
            {links}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 w-full rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 text-left"
            >
              Logout
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;

