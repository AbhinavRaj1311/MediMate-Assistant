import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const toDateTime = (value) => (value ? new Date(value).toLocaleString() : "-");

const MedicationPage = () => {
  const [medications, setMedications] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [requestForm, setRequestForm] = useState({
    doctorId: "",
    medicineName: "",
    dosage: "",
    frequency: "daily",
    time: "09:00",
    instructions: "",
    startDate: "",
    endDate: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [medsRes, remindersRes, doctorsRes, requestsRes] = await Promise.all([
        api.get("/medications"),
        api.get("/medications/reminders"),
        api.get("/appointments/doctors"),
        api.get("/request/my"),
      ]);

      setMedications(medsRes.data || []);
      setAlerts(remindersRes.data.recentAlerts || []);
      setDoctors(doctorsRes.data || []);
      setRequests(requestsRes.data || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load medications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const requestMedication = async (event) => {
    event.preventDefault();

    const payload = {
      doctorId: requestForm.doctorId || undefined,
      medicineName: requestForm.medicineName,
      dosage: requestForm.dosage,
      frequency: requestForm.frequency,
      time: requestForm.time
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      instructions: requestForm.instructions,
      startDate: requestForm.startDate || undefined,
      endDate: requestForm.endDate || undefined,
    };

    try {
      setSaving(true);
      await api.post("/request/medication", payload);
      setRequestForm({
        doctorId: "",
        medicineName: "",
        dosage: "",
        frequency: "daily",
        time: "09:00",
        instructions: "",
        startDate: "",
        endDate: "",
      });
      await loadData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to request medication");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel">
          <h1 className="font-display text-2xl font-bold text-slate-900">Medication Tracking & Alerts</h1>
          <p className="mt-1 text-sm text-slate-600">Manage medication schedule and receive reminder alerts.</p>
          {error && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        </section>

        <section className="panel">
          <h2 className="section-title">Request Medication</h2>
          <form onSubmit={requestMedication} className="grid gap-3 md:grid-cols-2">
            <select
              className="input-field md:col-span-2"
              value={requestForm.doctorId}
              onChange={(event) => setRequestForm((prev) => ({ ...prev, doctorId: event.target.value }))}
            >
              <option value="">Assign first available doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name} ({doctor.specialization || "General"})
                </option>
              ))}
            </select>
            <input
              className="input-field"
              placeholder="Medication name"
              value={requestForm.medicineName}
              onChange={(event) => setRequestForm((prev) => ({ ...prev, medicineName: event.target.value }))}
              required
            />
            <input
              className="input-field"
              placeholder="Dosage"
              value={requestForm.dosage}
              onChange={(event) => setRequestForm((prev) => ({ ...prev, dosage: event.target.value }))}
              required
            />
            <select
              className="input-field"
              value={requestForm.frequency}
              onChange={(event) => setRequestForm((prev) => ({ ...prev, frequency: event.target.value }))}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="every-8-hours">Every 8 Hours</option>
              <option value="every-12-hours">Every 12 Hours</option>
              <option value="custom">Custom</option>
            </select>
            <input
              className="input-field"
              placeholder="Times (09:00,21:00)"
              value={requestForm.time}
              onChange={(event) => setRequestForm((prev) => ({ ...prev, time: event.target.value }))}
              required
            />
            <input
              type="date"
              className="input-field"
              value={requestForm.startDate}
              onChange={(event) => setRequestForm((prev) => ({ ...prev, startDate: event.target.value }))}
            />
            <input
              type="date"
              className="input-field"
              value={requestForm.endDate}
              onChange={(event) => setRequestForm((prev) => ({ ...prev, endDate: event.target.value }))}
            />
            <textarea
              className="input-field md:col-span-2"
              rows="3"
              placeholder="Instructions"
              value={requestForm.instructions}
              onChange={(event) => setRequestForm((prev) => ({ ...prev, instructions: event.target.value }))}
            />
            <button type="submit" className="primary-btn md:col-span-2" disabled={saving}>
              {saving ? "Submitting..." : "Request Medication"}
            </button>
          </form>
        </section>

        <section className="panel">
          <h2 className="section-title">Medication List</h2>
          {loading ? (
            <p className="text-sm text-slate-600">Loading...</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {medications.map((item) => (
                <div key={item._id} className="list-card">
                  <p className="font-semibold text-slate-900">{item.medicineName}</p>
                  <p className="text-sm text-slate-600">Dose: {item.dosage}</p>
                  <p className="text-sm text-slate-600">Times: {(item.time || []).join(", ")}</p>
                  <p className="text-sm text-slate-600">Frequency: {item.frequency}</p>
                  <p className="text-sm text-slate-600">Start: {toDateTime(item.startDate)}</p>
                  <p className="text-sm text-slate-600">End: {toDateTime(item.endDate)}</p>
                  <p className="text-xs uppercase tracking-wide text-teal-700">{item.isActive ? "active" : "inactive"}</p>
                </div>
              ))}
              {medications.length === 0 && <p className="text-sm text-slate-500">No medications added yet.</p>}
            </div>
          )}
        </section>

        <section className="panel">
          <h2 className="section-title">Medication Request History</h2>
          <div className="space-y-2">
            {requests.filter((item) => item.type === "medication").length === 0 && (
              <p className="text-sm text-slate-500">No medication requests submitted.</p>
            )}
            {requests
              .filter((item) => item.type === "medication")
              .map((item) => (
                <div key={item._id} className="list-card">
                  <p className="font-semibold text-slate-900">{item.data?.medicineName}</p>
                  <p className="text-sm text-slate-600">Doctor: {item.doctorId?.name || "-"}</p>
                  <p className="text-xs uppercase tracking-wide text-teal-700">{item.status}</p>
                  {item.reviewNote && <p className="text-sm text-slate-700">Review note: {item.reviewNote}</p>}
                </div>
              ))}
          </div>
        </section>

        <section className="panel border-coral-200 bg-coral-50">
          <h2 className="section-title">Recent Medication Alerts</h2>
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div key={alert._id} className="rounded-xl border border-coral-200 bg-white px-3 py-2 text-sm text-slate-700">
                {alert.message} <span className="text-xs text-slate-500">({toDateTime(alert.triggeredAt)})</span>
              </div>
            ))}
            {alerts.length === 0 && <p className="text-sm text-slate-600">No alerts yet.</p>}
          </div>
        </section>
      </main>
    </div>
  );
};

export default MedicationPage;
