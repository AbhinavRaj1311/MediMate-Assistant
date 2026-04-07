import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "super_admin";
  const isDoctor = user?.role === "doctor";

  const navClassName = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive ? "bg-slate-900 text-white" : "bg-white/60 text-slate-700 hover:bg-white"
    }`;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-xl font-bold text-slate-900">MediMate Assistant</p>
          <p className="text-xs text-slate-500">
            Welcome, {user?.name || "Patient"} {isAdmin ? "(Super Admin)" : isDoctor ? "(Doctor)" : "(Patient)"}
          </p>
        </div>

        <nav className="flex items-center gap-2">
          {isAdmin ? (
            <>
              <NavLink to="/admin/dashboard" className={navClassName}>
                Admin Dashboard
              </NavLink>
              <NavLink to="/admin/patients" className={navClassName}>
                Patients
              </NavLink>
              <NavLink to="/admin/appointments" className={navClassName}>
                Appointments
              </NavLink>
              <NavLink to="/admin/doctors" className={navClassName}>
                Doctors
              </NavLink>
            </>
          ) : isDoctor ? (
            <>
              <NavLink to="/doctor/dashboard" className={navClassName}>
                Doctor Dashboard
              </NavLink>
              <NavLink to="/doctor/appointments" className={navClassName}>
                Manage Appointments
              </NavLink>
              <NavLink to="/chat" className={navClassName}>
                Chat
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/dashboard" className={navClassName}>
                Dashboard
              </NavLink>
              <NavLink to="/medications" className={navClassName}>
                Medications
              </NavLink>
              <NavLink to="/chat" className={navClassName}>
                Chat
              </NavLink>
            </>
          )}

          <NotificationBell />

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full bg-coral-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-coral-600"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
