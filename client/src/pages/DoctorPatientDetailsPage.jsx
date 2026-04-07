import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const toDateTime = (value) => (value ? new Date(value).toLocaleString() : "-");

const DoctorPatientDetailsPage = () => {
  const { id } = useParams();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/doctor/patients/${id}`);
      setPayload(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load patient details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm text-slate-600">Loading patient details...</p>
        </main>
      </div>
    );
  }

  if (!payload?.patient) {
    return (
      <div>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm text-red-600">{error || "Patient not found"}</p>
        </main>
      </div>
    );
  }

  const { patient, chats = [], appointments = [], medications = [] } = payload;

  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel">
          <h1 className="font-display text-2xl font-bold text-slate-900">{patient.name}</h1>
          <p className="text-sm text-slate-600">{patient.email}</p>
          <p className="text-sm text-slate-600">Age: {patient.age ?? "-"}, Gender: {patient.gender || "-"}</p>
        </section>

        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="grid gap-6 xl:grid-cols-2">
          <article className="panel">
            <h2 className="section-title">Medical History</h2>
            <div className="space-y-2">
              {(patient.patientRecords || []).map((record) => (
                <div key={record._id} className="list-card">
                  <p className="font-semibold text-slate-900">{record.condition}</p>
                  <p className="text-sm text-slate-600">Visit: {toDateTime(record.visitDate)}</p>
                  <p className="text-sm text-slate-700">{record.notes || "No notes"}</p>
                </div>
              ))}
              {(patient.patientRecords || []).length === 0 && <p className="text-sm text-slate-500">No records available.</p>}
            </div>
          </article>

          <article className="panel">
            <h2 className="section-title">Appointments</h2>
            <div className="space-y-2">
              {appointments.map((item) => (
                <div key={item._id} className="list-card">
                  <p className="text-sm text-slate-700">{toDateTime(item.date)}</p>
                  <p className="text-sm text-slate-700">Reason: {item.reason}</p>
                  <p className="text-xs uppercase tracking-wide text-teal-700">{item.status}</p>
                  <p className="text-sm text-slate-600">Notes: {item.notes || "-"}</p>
                </div>
              ))}
              {appointments.length === 0 && <p className="text-sm text-slate-500">No appointments found.</p>}
            </div>
          </article>
        </section>

        <section className="panel">
          <h2 className="section-title">Chat History</h2>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-2">
            {chats.map((chat) => (
              <div key={chat._id} className="list-card">
                <p className="text-xs text-slate-500">{toDateTime(chat.createdAt)}</p>
                <p className="text-sm text-slate-800">Q: {chat.message}</p>
                <p className="text-sm text-slate-700">A: {chat.response}</p>
              </div>
            ))}
            {chats.length === 0 && <p className="text-sm text-slate-500">No chats found.</p>}
          </div>
        </section>

        <section className="panel">
          <h2 className="section-title">Medications</h2>
          <div className="grid gap-2 md:grid-cols-2">
            {medications.map((med) => (
              <div key={med._id} className="list-card">
                <p className="font-semibold text-slate-900">{med.medicineName}</p>
                <p className="text-sm text-slate-600">{med.dosage}</p>
                <p className="text-sm text-slate-600">Times: {(med.time || []).join(", ")}</p>
              </div>
            ))}
            {medications.length === 0 && <p className="text-sm text-slate-500">No medications found.</p>}
          </div>
        </section>
      </main>
    </div>
  );
};

export default DoctorPatientDetailsPage;
