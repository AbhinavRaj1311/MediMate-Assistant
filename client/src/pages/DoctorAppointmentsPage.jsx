import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const toDateTime = (value) => (value ? new Date(value).toLocaleString() : "-");

const DoctorAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState({ date: "", notes: "", status: "pending" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAppointments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/doctor/appointments");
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

  const approveReject = async (id, status) => {
    try {
      await api.put(`/doctor/approve-appointment/${id}`, { status });
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to update appointment");
    }
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      date: item.date ? new Date(item.date).toISOString().slice(0, 16) : "",
      notes: item.notes || "",
      status: item.status,
    });
  };

  const saveEdit = async (event) => {
    event.preventDefault();

    try {
      await api.put(`/doctor/update-appointment/${editingId}`, form);
      setEditingId("");
      await loadAppointments();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to update appointment");
    }
  };

  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel">
          <h1 className="font-display text-2xl font-bold text-slate-900">Doctor Appointment Management</h1>
          <p className="mt-1 text-sm text-slate-600">Approve/reject appointments, reschedule date/time, and add notes.</p>
          {error && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        </section>

        {editingId && (
          <section className="panel">
            <h2 className="section-title">Update Appointment</h2>
            <form onSubmit={saveEdit} className="grid gap-3 md:grid-cols-2">
              <input type="datetime-local" value={form.date} onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))} className="input-field" required />
              <select value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))} className="input-field">
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <textarea value={form.notes} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} rows="3" className="input-field md:col-span-2" placeholder="Doctor notes" />
              <div className="flex gap-2 md:col-span-2">
                <button className="primary-btn" type="submit">Save</button>
                <button className="secondary-btn" type="button" onClick={() => setEditingId("")}>Cancel</button>
              </div>
            </form>
          </section>
        )}

        <section className="panel overflow-x-auto">
          {loading ? (
            <p className="text-sm text-slate-600">Loading...</p>
          ) : (
            <table className="w-full min-w-[900px] table-auto border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3">Patient</th>
                  <th className="py-3">Date</th>
                  <th className="py-3">Reason</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((item) => (
                  <tr key={item._id} className="border-b border-slate-100">
                    <td className="py-3">
                      <p className="font-semibold text-slate-900">{item.user?.name}</p>
                      <p className="text-xs text-slate-500">{item.user?.email}</p>
                    </td>
                    <td className="py-3">{toDateTime(item.date)}</td>
                    <td className="py-3">{item.reason}</td>
                    <td className="py-3 uppercase text-teal-700">{item.status}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => approveReject(item._id, "approved")} type="button" className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Approve</button>
                        <button onClick={() => approveReject(item._id, "rejected")} type="button" className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white">Reject</button>
                        <button onClick={() => openEdit(item)} type="button" className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white">Modify</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && appointments.length === 0 && <p className="mt-3 text-sm text-slate-500">No appointments found.</p>}
        </section>
      </main>
    </div>
  );
};

export default DoctorAppointmentsPage;
