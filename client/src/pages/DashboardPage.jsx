import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import AppointmentForm from "../components/forms/AppointmentForm";
import api from "../api/axiosInstance";

const formatDateTime = (value) => {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString();
};

const DashboardPage = () => {
  const [profile, setProfile] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [records, setRecords] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [medications, setMedications] = useState([]);
  const [requests, setRequests] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [recordRequestForm, setRecordRequestForm] = useState({
    condition: "",
    visitDate: "",
    notes: "",
    doctorId: "",
  });
  const [medicationRequestForm, setMedicationRequestForm] = useState({
    medicineName: "",
    dosage: "",
    frequency: "daily",
    time: "09:00",
    instructions: "",
    startDate: "",
    endDate: "",
    doctorId: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadDashboardData = async () => {
    setError("");
    setLoading(true);

    try {
      const [profileRes, recordsRes, appointmentsRes, medicationsRes, requestsRes] = await Promise.all([
        api.get("/user/profile"),
        api.get("/user/records"),
        api.get("/appointments"),
        api.get("/medications"),
        api.get("/request/my"),
      ]);

      const doctorsRes = await api.get("/appointments/doctors");

      setProfile(profileRes.data);
      setRecords(recordsRes.data || []);
      setAppointments(appointmentsRes.data || []);
      setMedications(medicationsRes.data || []);
      setRequests(requestsRes.data || []);
      setDoctors(doctorsRes.data || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    const refreshAppointments = async () => {
      await loadDashboardData();
    };

    const refreshFromStorage = async (event) => {
      if (event.key === "appointments:lastUpdate") {
        await loadDashboardData();
      }
    };

    window.addEventListener("appointments:refresh", refreshAppointments);
    window.addEventListener("storage", refreshFromStorage);

    return () => {
      window.removeEventListener("appointments:refresh", refreshAppointments);
      window.removeEventListener("storage", refreshFromStorage);
    };
  }, []);

  const handleSaveAction = async (action) => {
    setSaving(true);
    setError("");

    try {
      await action();
      await loadDashboardData();
      return true;
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Action failed");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleAddAppointment = async (formData) => {
    return handleSaveAction(() => api.post("/appointments", formData));
  };

  const handleDeleteAppointment = async (appointmentId) => {
    await handleSaveAction(() => api.delete(`/appointments/${appointmentId}`));
  };

  const handleRequestRecord = async (event) => {
    event.preventDefault();
    const payload = {
      condition: recordRequestForm.condition,
      visitDate: recordRequestForm.visitDate,
      notes: recordRequestForm.notes,
      doctorId: recordRequestForm.doctorId || undefined,
    };

    const ok = await handleSaveAction(() => api.post("/request/record", payload));
    if (ok) {
      setRecordRequestForm({ condition: "", visitDate: "", notes: "", doctorId: "" });
    }
  };

  const handleRequestMedication = async (event) => {
    event.preventDefault();
    const payload = {
      medicineName: medicationRequestForm.medicineName,
      dosage: medicationRequestForm.dosage,
      frequency: medicationRequestForm.frequency,
      time: medicationRequestForm.time
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      instructions: medicationRequestForm.instructions,
      startDate: medicationRequestForm.startDate || undefined,
      endDate: medicationRequestForm.endDate || undefined,
      doctorId: medicationRequestForm.doctorId || undefined,
    };

    const ok = await handleSaveAction(() => api.post("/request/medication", payload));
    if (ok) {
      setMedicationRequestForm({
        medicineName: "",
        dosage: "",
        frequency: "daily",
        time: "09:00",
        instructions: "",
        startDate: "",
        endDate: "",
        doctorId: "",
      });
    }
  };

  const checkReminders = async () => {
    setError("");

    try {
      const response = await api.get("/medications/reminders");
      setReminders(response.data.recentAlerts || response.data.reminders || []);
      await loadDashboardData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to check reminders");
    }
  };

  const stats = useMemo(
    () => [
      { label: "Patient Records", value: records.length },
      { label: "Appointments", value: appointments.length },
      { label: "Medications", value: medications.length },
      { label: "Pending Requests", value: requests.filter((item) => item.status === "pending").length },
    ],
    [records.length, appointments.length, medications.length, requests]
  );

  if (loading) {
    return (
      <div>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm text-slate-600">Loading dashboard...</p>
        </main>
      </div>
    );
  }

  return (
    <div>
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel bg-gradient-to-br from-teal-600 to-slate-900 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-mint-200">Patient Portal</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{profile?.name || "User"}</h1>
          <p className="mt-1 text-sm text-mint-100">{profile?.email}</p>
        </section>

        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <article key={stat.label} className="panel">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-2 font-display text-3xl font-bold text-slate-900">{stat.value}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <article className="panel">
            <h2 className="section-title">Request Patient Record</h2>
            <form onSubmit={handleRequestRecord} className="space-y-3">
              <input
                className="input-field"
                placeholder="Condition"
                value={recordRequestForm.condition}
                onChange={(event) =>
                  setRecordRequestForm((prev) => ({ ...prev, condition: event.target.value }))
                }
                required
              />
              <input
                type="date"
                className="input-field"
                value={recordRequestForm.visitDate}
                onChange={(event) =>
                  setRecordRequestForm((prev) => ({ ...prev, visitDate: event.target.value }))
                }
                required
              />
              <select
                className="input-field"
                value={recordRequestForm.doctorId}
                onChange={(event) =>
                  setRecordRequestForm((prev) => ({ ...prev, doctorId: event.target.value }))
                }
              >
                <option value="">Assign first available doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.name} ({doctor.specialization || "General"})
                  </option>
                ))}
              </select>
              <textarea
                className="input-field"
                rows="3"
                placeholder="Notes"
                value={recordRequestForm.notes}
                onChange={(event) =>
                  setRecordRequestForm((prev) => ({ ...prev, notes: event.target.value }))
                }
              />
              <button type="submit" className="primary-btn" disabled={saving}>
                {saving ? "Submitting..." : "Request Record"}
              </button>
            </form>
          </article>

          <article className="panel">
            <h2 className="section-title">Book Appointment</h2>
            <AppointmentForm onSubmit={handleAddAppointment} loading={saving} doctors={doctors} />
          </article>

          <article className="panel">
            <h2 className="section-title">Request Medication</h2>
            <form onSubmit={handleRequestMedication} className="space-y-3">
              <input
                className="input-field"
                placeholder="Medication name"
                value={medicationRequestForm.medicineName}
                onChange={(event) =>
                  setMedicationRequestForm((prev) => ({ ...prev, medicineName: event.target.value }))
                }
                required
              />
              <input
                className="input-field"
                placeholder="Dosage"
                value={medicationRequestForm.dosage}
                onChange={(event) =>
                  setMedicationRequestForm((prev) => ({ ...prev, dosage: event.target.value }))
                }
                required
              />
              <select
                className="input-field"
                value={medicationRequestForm.frequency}
                onChange={(event) =>
                  setMedicationRequestForm((prev) => ({ ...prev, frequency: event.target.value }))
                }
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
                value={medicationRequestForm.time}
                onChange={(event) =>
                  setMedicationRequestForm((prev) => ({ ...prev, time: event.target.value }))
                }
                required
              />
              <select
                className="input-field"
                value={medicationRequestForm.doctorId}
                onChange={(event) =>
                  setMedicationRequestForm((prev) => ({ ...prev, doctorId: event.target.value }))
                }
              >
                <option value="">Assign first available doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.name} ({doctor.specialization || "General"})
                  </option>
                ))}
              </select>
              <textarea
                className="input-field"
                rows="3"
                placeholder="Instructions"
                value={medicationRequestForm.instructions}
                onChange={(event) =>
                  setMedicationRequestForm((prev) => ({ ...prev, instructions: event.target.value }))
                }
              />
              <button type="submit" className="primary-btn" disabled={saving}>
                {saving ? "Submitting..." : "Request Medication"}
              </button>
            </form>
            <button type="button" onClick={checkReminders} className="secondary-btn mt-3 w-full">
              Check Due Reminders
            </button>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="panel">
            <h2 className="section-title">Patient Records</h2>
            <div className="space-y-3">
              {records.length === 0 && <p className="text-sm text-slate-500">No records added yet.</p>}
              {records.map((record) => (
                <div key={record._id} className="list-card">
                  <p className="font-semibold text-slate-900">{record.condition}</p>
                  <p className="text-sm text-slate-600">Doctor: {record.doctor || "-"}</p>
                  <p className="text-sm text-slate-600">Visit: {formatDateTime(record.visitDate)}</p>
                  <p className="mt-1 text-sm text-slate-700">{record.notes || "No notes"}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="panel">
            <h2 className="section-title">Appointments</h2>
            <div className="space-y-3">
              {appointments.length === 0 && <p className="text-sm text-slate-500">No appointments booked.</p>}
              {appointments.map((appointment) => (
                <div key={appointment._id} className="list-card">
                  <p className="font-semibold text-slate-900">{appointment.doctor?.name || "Assigned Doctor"}</p>
                  <p className="text-sm text-slate-600">Doctor: {appointment.doctor?.name || "-"}</p>
                  <p className="text-sm text-slate-600">{formatDateTime(appointment.date)}</p>
                  <p className="text-sm text-slate-600">Time: {appointment.time || "-"}</p>
                  <p className="mt-1 text-sm text-slate-700">{appointment.reason}</p>
                  <p className="text-sm text-slate-600">Notes: {appointment.notes || "-"}</p>
                  <p className="text-xs uppercase tracking-wide text-teal-700">{appointment.status}</p>
                  <button
                    type="button"
                    onClick={() => handleDeleteAppointment(appointment._id)}
                    className="danger-link"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </article>

          <article className="panel lg:col-span-2">
            <h2 className="section-title">Medications</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {medications.length === 0 && <p className="text-sm text-slate-500">No medications added.</p>}
              {medications.map((medication) => (
                <div key={medication._id} className="list-card">
                  <p className="font-semibold text-slate-900">{medication.medicineName}</p>
                  <p className="text-sm text-slate-600">Dose: {medication.dosage}</p>
                  <p className="text-sm text-slate-600">Frequency: {medication.frequency}</p>
                  <p className="text-sm text-slate-600">Times: {(medication.time || []).join(", ")}</p>
                  <p className="text-sm text-slate-600">
                    Start Date: {formatDateTime(medication.startDate)}
                  </p>
                  <p className="text-sm text-slate-600">End Date: {formatDateTime(medication.endDate)}</p>
                  <p className="mt-1 text-sm text-slate-700">{medication.instructions || "No instructions"}</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="panel">
          <h2 className="section-title">My Requests</h2>
          <div className="space-y-2">
            {requests.length === 0 && <p className="text-sm text-slate-500">No requests submitted.</p>}
            {requests.map((item) => (
              <div key={item._id} className="list-card">
                <p className="font-semibold text-slate-900 capitalize">{item.type} request</p>
                <p className="text-sm text-slate-600">Doctor: {item.doctorId?.name || "-"}</p>
                <p className="text-sm text-slate-600">Created: {formatDateTime(item.createdAt)}</p>
                <p className="text-xs uppercase tracking-wide text-teal-700">{item.status}</p>
                {item.reviewNote && <p className="text-sm text-slate-700">Review note: {item.reviewNote}</p>}
              </div>
            ))}
          </div>
        </section>

        {reminders.length > 0 && (
          <section className="panel border-coral-200 bg-coral-50">
            <h2 className="section-title">Reminder Results</h2>
            <div className="space-y-2">
              {reminders.map((reminder) => (
                <p key={reminder._id || reminder.medicationId} className="text-sm text-slate-700">
                  {reminder.message || reminder.reminder}
                </p>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
