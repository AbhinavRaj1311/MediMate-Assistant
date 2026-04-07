import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Footer from "./components/Footer";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DoctorRegisterPage from "./pages/DoctorRegisterPage";
import DashboardPage from "./pages/DashboardPage";
import MedicationPage from "./pages/MedicationPage";
import ChatPage from "./pages/ChatPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminPatientsPage from "./pages/AdminPatientsPage";
import AdminPatientDetailsPage from "./pages/AdminPatientDetailsPage";
import AdminAppointmentsPage from "./pages/AdminAppointmentsPage";
import AdminDoctorsPage from "./pages/AdminDoctorsPage";
import DoctorDashboardPage from "./pages/DoctorDashboardPage";
import DoctorPatientDetailsPage from "./pages/DoctorPatientDetailsPage";
import DoctorAppointmentsPage from "./pages/DoctorAppointmentsPage";
import NotFoundPage from "./pages/NotFoundPage";

const App = () => {
  const { isAuthenticated, user } = useAuth();

  const homePath = isAuthenticated
    ? user?.role === "super_admin"
      ? "/admin/dashboard"
      : user?.role === "doctor"
        ? "/doctor/dashboard"
        : "/dashboard"
    : "/login";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 bg-[radial-gradient(circle_at_15%_15%,rgba(20,184,166,0.16),transparent_38%),radial-gradient(circle_at_80%_0%,rgba(251,146,60,0.22),transparent_40%)]">
      <Routes>
        <Route path="/" element={<Navigate to={homePath} replace />} />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to={homePath} replace /> : <LoginPage />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to={homePath} replace /> : <RegisterPage />}
        />
        <Route
          path="/doctor/register"
          element={isAuthenticated ? <Navigate to={homePath} replace /> : <DoctorRegisterPage />}
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["patient"]}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/medications"
          element={
            <ProtectedRoute allowedRoles={["patient"]}>
              <MedicationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute allowedRoles={["patient", "doctor"]}>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/patients"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <AdminPatientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/patients/:id"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <AdminPatientDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/appointments"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <AdminAppointmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/doctors"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <AdminDoctorsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/dashboard"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/patients/:id"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorPatientDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctor/appointments"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <DoctorAppointmentsPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Footer />
    </div>
  );
};

export default App;
