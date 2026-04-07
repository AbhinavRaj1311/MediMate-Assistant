import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const toDateTime = (value) => (value ? new Date(value).toLocaleString() : "-");

const AdminAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [formData, setFormData] = useState({
    doctorId: "",
    date: "",
    reason: "",
    notes: "",
    status: "pending",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAppointments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/appointments");
      setAppointments(response.data || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const openEdit = (appointment) => {
    setEditingId(appointment._id);
    setFormData({
      doctorId: appointment.doctor?._id || "",
      date: appointment.date
        ? new Date(appointment.date).toISOString().slice(0, 16)
        : "",
      reason: appointment.reason,
      notes: appointment.notes || "",
      status: appointment.status,
    });
  };

  const closeEdit = () => {
    setEditingId("");
    setFormData({
      doctorId: "",
      date: "",
      reason: "",
      notes: "",
      status: "pending",
    });
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    try {
      await api.put(`/admin/appointments/${editingId}`, formData);
      closeEdit();
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to update appointment");
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/admin/appointments/${id}`, { status });
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this appointment?");
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/admin/appointments/${id}`);
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to delete appointment");
    }
  };

  return (
    <div>
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel">
          <h1 className="font-display text-2xl font-bold text-slate-900">Appointment Management</h1>
          <p className="mt-1 text-sm text-slate-600">Approve, reject, edit, or delete appointments for all users.</p>
          {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        </section>

        {editingId && (
          <section className="panel">
            <h2 className="section-title">Edit Appointment</h2>
            <form onSubmit={handleUpdate} className="grid gap-3 md:grid-cols-2">
              <input
                value={formData.doctorId}
                onChange={(event) => setFormData((prev) => ({ ...prev, doctorId: event.target.value }))}
                placeholder="Doctor ID"
                className="input-field"
                required
              />
              <input
                value={formData.reason}
                onChange={(event) => setFormData((prev) => ({ ...prev, reason: event.target.value }))}
                placeholder="Reason"
                className="input-field"
                required
              />
              <input
                type="datetime-local"
                value={formData.date}
                onChange={(event) => setFormData((prev) => ({ ...prev, date: event.target.value }))}
                className="input-field"
                required
              />
              <select
                value={formData.status}
                onChange={(event) => setFormData((prev) => ({ ...prev, status: event.target.value }))}
                className="input-field"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <textarea
                value={formData.notes}
                onChange={(event) => setFormData((prev) => ({ ...prev, notes: event.target.value }))}
                placeholder="Notes"
                rows="3"
                className="input-field md:col-span-2"
              />
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" className="primary-btn">Save Changes</button>
                <button type="button" onClick={closeEdit} className="secondary-btn">Cancel</button>
              </div>
            </form>
          </section>
        )}

        <section className="panel overflow-x-auto">
          {loading ? (
            <p className="text-sm text-slate-600">Loading appointments...</p>
          ) : (
            <table className="w-full min-w-[960px] table-auto border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3">Patient</th>
                  <th className="py-3">Doctor</th>
                  <th className="py-3">Date</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment._id} className="border-b border-slate-100">
                    <td className="py-3">
                      <p className="font-semibold text-slate-900">{appointment.user?.name || "-"}</p>
                      <p className="text-xs text-slate-500">{appointment.user?.email || "-"}</p>
                    </td>
                    <td className="py-3">{appointment.doctor?.name || "-"}</td>
                    <td className="py-3">{toDateTime(appointment.date)}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                        {appointment.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatus(appointment._id, "approved")}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatus(appointment._id, "rejected")}
                          className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(appointment)}
                          className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(appointment._id)}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loading && appointments.length === 0 && (
            <p className="mt-3 text-sm text-slate-500">No appointments found.</p>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminAppointmentsPage;
