import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const AdminDoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDoctors = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/all-doctors");
      setDoctors(response.data || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/admin/approve-doctor/${id}`, { status });
      await loadDoctors();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to update doctor status");
    }
  };

  const removeDoctor = async (id) => {
    if (!window.confirm("Delete this doctor account?")) {
      return;
    }

    try {
      await api.delete(`/admin/users/${id}`);
      await loadDoctors();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to delete doctor");
    }
  };

  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel">
          <h1 className="font-display text-2xl font-bold text-slate-900">Doctor Approval & Management</h1>
          <p className="mt-1 text-sm text-slate-600">Approve or reject doctor registrations and manage doctor accounts.</p>
          {error && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        </section>

        <section className="panel overflow-x-auto">
          {loading ? (
            <p className="text-sm text-slate-600">Loading...</p>
          ) : (
            <table className="w-full min-w-[860px] table-auto border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3">Name</th>
                  <th className="py-3">Email</th>
                  <th className="py-3">Specialization</th>
                  <th className="py-3">Experience</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id} className="border-b border-slate-100">
                    <td className="py-3 font-semibold text-slate-900">{doctor.name}</td>
                    <td className="py-3">{doctor.email}</td>
                    <td className="py-3">{doctor.specialization || "-"}</td>
                    <td className="py-3">{doctor.experience ?? 0} yrs</td>
                    <td className="py-3 uppercase text-teal-700">{doctor.doctorStatus || "-"}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => updateStatus(doctor._id, "approved")} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Approve</button>
                        <button type="button" onClick={() => updateStatus(doctor._id, "rejected")} className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white">Reject</button>
                        <button type="button" onClick={() => removeDoctor(doctor._id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loading && doctors.length === 0 && <p className="mt-3 text-sm text-slate-500">No doctors found.</p>}
        </section>
      </main>
    </div>
  );
};

export default AdminDoctorsPage;
