import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const toDateTime = (value) => (value ? new Date(value).toLocaleString() : "-");

const AdminPatientDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [medForm, setMedForm] = useState({
    medicineName: "",
    dosage: "",
    instructions: "",
    frequency: "daily",
    time: "09:00",
    endDate: "",
  });

  const loadPatientDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/admin/patient/${id}`);
      setPayload(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load patient details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPatientDetails();
  }, [loadPatientDetails]);

  const patient = payload?.patient;
  const chats = payload?.chats || [];
  const appointments = payload?.appointments || [];
  const medications = payload?.medications || [];

  const stats = useMemo(
    () => [
      { label: "Records", value: patient?.patientRecords?.length || 0 },
      { label: "Chats", value: chats.length },
      { label: "Appointments", value: appointments.length },
      { label: "Medications", value: medications.length },
    ],
    [patient?.patientRecords?.length, chats.length, appointments.length, medications.length]
  );

  const handleMedicationCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await api.post("/admin/medications", {
        userId: id,
        ...medForm,
        time: medForm.time
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      });

      setMedForm({
        medicineName: "",
        dosage: "",
        instructions: "",
        frequency: "daily",
        time: "09:00",
        endDate: "",
      });
      await loadPatientDetails();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to add medication");
    } finally {
      setSaving(false);
    }
  };

  const updateMedicationStatus = async (medicationId, isActive) => {
    try {
      await api.put(`/admin/medications/${medicationId}`, { isActive: !isActive });
      await loadPatientDetails();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to update medication");
    }
  };

  const deleteMedication = async (medicationId) => {
    const confirmed = window.confirm("Delete this medication?");
    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/admin/medications/${medicationId}`);
      await loadPatientDetails();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to delete medication");
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm text-slate-600">Loading patient profile...</p>
        </main>
      </div>
    );
  }

  if (!patient) {
    return (
      <div>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm text-red-600">Patient not found.</p>
        </main>
      </div>
    );
  }

  return (
    <div>
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel">
          <button
            type="button"
            onClick={() => navigate("/admin/patients")}
            className="mb-3 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            Back to Patients
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-900">{patient.name}</h1>
          <p className="mt-1 text-sm text-slate-600">{patient.email}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
            <div className="list-card">Age: {patient.age ?? "-"}</div>
            <div className="list-card capitalize">Gender: {patient.gender || "-"}</div>
            <div className="list-card capitalize">Role: {patient.role}</div>
            <div className="list-card">Joined: {toDateTime(patient.createdAt)}</div>
          </div>
        </section>

        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <article key={stat.label} className="panel">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="font-display text-3xl font-bold text-slate-900">{stat.value}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <article className="panel">
            <h2 className="section-title">Medical History</h2>
            <div className="space-y-3">
              {(patient.patientRecords || []).map((record) => (
                <div key={record._id} className="list-card">
                  <p className="font-semibold text-slate-900">{record.condition}</p>
                  <p className="text-sm text-slate-600">Doctor: {record.doctor || "-"}</p>
                  <p className="text-sm text-slate-600">Visit: {toDateTime(record.visitDate)}</p>
                  <p className="mt-1 text-sm text-slate-700">{record.notes || "No notes"}</p>
                </div>
              ))}
              {(patient.patientRecords || []).length === 0 && (
                <p className="text-sm text-slate-500">No medical records available.</p>
              )}
            </div>
          </article>

          <article className="panel">
            <h2 className="section-title">Appointments</h2>
            <div className="space-y-3">
              {appointments.map((appointment) => (
                <div key={appointment._id} className="list-card">
                  <p className="font-semibold text-slate-900">{appointment.doctor?.name || "Assigned Doctor"}</p>
                  <p className="text-sm text-slate-600">{toDateTime(appointment.date)}</p>
                  <p className="text-sm text-slate-600">Reason: {appointment.reason}</p>
                  <p className="text-xs uppercase tracking-wide text-teal-700">{appointment.status}</p>
                  <p className="text-sm text-slate-600">Notes: {appointment.notes || "-"}</p>
                </div>
              ))}
              {appointments.length === 0 && <p className="text-sm text-slate-500">No appointments found.</p>}
            </div>
          </article>
        </section>

        <section className="panel">
          <h2 className="section-title">Medication Management</h2>

          <form onSubmit={handleMedicationCreate} className="grid gap-3 lg:grid-cols-3">
            <input
              value={medForm.medicineName}
              onChange={(event) => setMedForm((prev) => ({ ...prev, medicineName: event.target.value }))}
              placeholder="Medication Name"
              required
              className="input-field"
            />
            <input
              value={medForm.dosage}
              onChange={(event) => setMedForm((prev) => ({ ...prev, dosage: event.target.value }))}
              placeholder="Dosage"
              required
              className="input-field"
            />
            <input
              type="text"
              value={medForm.time}
              onChange={(event) => setMedForm((prev) => ({ ...prev, time: event.target.value }))}
              placeholder="Times (09:00,21:00)"
              required
              className="input-field"
            />
            <select
              value={medForm.frequency}
              onChange={(event) => setMedForm((prev) => ({ ...prev, frequency: event.target.value }))}
              className="input-field"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="every-8-hours">Every 8 Hours</option>
              <option value="every-12-hours">Every 12 Hours</option>
            </select>
            <input
              value={medForm.instructions}
              onChange={(event) => setMedForm((prev) => ({ ...prev, instructions: event.target.value }))}
              placeholder="Instructions"
              className="input-field lg:col-span-2"
            />
            <input
              type="date"
              value={medForm.endDate}
              onChange={(event) => setMedForm((prev) => ({ ...prev, endDate: event.target.value }))}
              className="input-field lg:col-span-3"
            />
            <button type="submit" className="primary-btn lg:col-span-3" disabled={saving}>
              {saving ? "Saving..." : "Add Medication"}
            </button>
          </form>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {medications.map((medication) => (
              <div key={medication._id} className="list-card">
                <p className="font-semibold text-slate-900">{medication.medicineName}</p>
                <p className="text-sm text-slate-600">{medication.dosage}</p>
                <p className="text-sm text-slate-600">{medication.frequency} at {(medication.time || []).join(", ")}</p>
                <p className="text-sm text-slate-600">Start: {toDateTime(medication.startDate)}</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => updateMedicationStatus(medication._id, medication.isActive)}
                    className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {medication.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMedication(medication._id)}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {medications.length === 0 && <p className="text-sm text-slate-500">No medications found.</p>}
          </div>
        </section>

        <section className="panel">
          <h2 className="section-title">Patient Chat History</h2>
          <div className="max-h-[24rem] space-y-3 overflow-y-auto pr-2">
            {chats.map((chat) => (
              <div key={chat._id} className="list-card">
                <p className="text-xs text-slate-500">{toDateTime(chat.createdAt)}</p>
                <p className="mt-1 text-sm text-slate-800">Q: {chat.message}</p>
                <p className="mt-1 text-sm text-slate-700">A: {chat.response}</p>
              </div>
            ))}
            {chats.length === 0 && <p className="text-sm text-slate-500">No chats recorded.</p>}
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminPatientDetailsPage;
