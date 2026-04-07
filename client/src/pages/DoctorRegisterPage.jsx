import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";

const DoctorRegisterPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    specialization: "",
    experience: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/doctor/register", {
        ...formData,
        experience: Number(formData.experience),
      });
      setSuccess(response.data.message || "Doctor registration submitted");
      setTimeout(() => navigate("/login"), 1200);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Doctor registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1 className="auth-title">Doctor Registration</h1>
        <p className="auth-subtitle">Create doctor account. Super admin approval is required before login.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" required className="input-field" />
          <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" required className="input-field" />
          <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Password" required minLength={6} className="input-field" />
          <input name="specialization" value={formData.specialization} onChange={handleChange} placeholder="Specialization" required className="input-field" />
          <input type="number" min="0" name="experience" value={formData.experience} onChange={handleChange} placeholder="Experience (years)" required className="input-field" />

          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-emerald-700">{success}</p>}

          <button type="submit" disabled={loading} className="primary-btn w-full">
            {loading ? "Submitting..." : "Register as Doctor"}
          </button>
        </form>

        <p className="mt-5 text-sm text-slate-600">
          Back to{" "}
          <Link to="/login" className="font-semibold text-teal-700 hover:text-teal-800">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default DoctorRegisterPage;
