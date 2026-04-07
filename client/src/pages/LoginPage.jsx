import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const navigate = useNavigate();
  const { setAuthData } = useAuth();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", formData);
      const loggedInUser = response.data.user;
      setAuthData({ token: response.data.token, user: loggedInUser });
      const redirectPath =
        loggedInUser?.role === "super_admin"
          ? "/admin/dashboard"
          : loggedInUser?.role === "doctor"
            ? "/doctor/dashboard"
            : "/dashboard";

      navigate(redirectPath);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1 className="auth-title">Sign In</h1>
        <p className="auth-subtitle">Access your health dashboard and assistant.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email"
            required
            className="input-field"
          />
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password"
            required
            className="input-field"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={loading} className="primary-btn w-full">
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="mt-5 text-sm text-slate-600">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800">
            Register
          </Link>
        </p>

        <p className="mt-2 text-sm text-slate-600">
          Are you a doctor?{" "}
          <Link to="/doctor/register" className="font-semibold text-teal-700 hover:text-teal-800">
            Register as Doctor
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
