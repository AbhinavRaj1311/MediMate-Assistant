import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const toDateTime = (value) => (value ? new Date(value).toLocaleString() : "-");

const DoctorDashboardPage = () => {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [requests, setRequests] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recordForm, setRecordForm] = useState({
    patientId: "",
    condition: "",
    visitDate: "",
    notes: "",
  });
  const [medicationForm, setMedicationForm] = useState({
    patientId: "",
    medicineName: "",
    dosage: "",
    frequency: "daily",
    time: "09:00",
    instructions: "",
    startDate: "",
    endDate: "",
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [patientsRes, appointmentsRes, requestsRes] = await Promise.all([
        api.get("/doctor/patients"),
        api.get("/doctor/appointments"),
        api.get("/doctor/requests"),
      ]);

      setPatients(patientsRes.data || []);
      setAppointments(appointmentsRes.data || []);
      setRequests(requestsRes.data || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load doctor dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitRecord = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      await api.post("/records", recordForm);
      setRecordForm({ patientId: "", condition: "", visitDate: "", notes: "" });
      await loadData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to add patient record");
    } finally {
      setSaving(false);
    }
  };

  const submitMedication = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setError("");
      await api.post("/medications", {
        userId: medicationForm.patientId,
        medicineName: medicationForm.medicineName,
        dosage: medicationForm.dosage,
        frequency: medicationForm.frequency,
        time: medicationForm.time
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
        instructions: medicationForm.instructions,
        startDate: medicationForm.startDate || undefined,
        endDate: medicationForm.endDate || undefined,
      });
      setMedicationForm({
        patientId: "",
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
      setError(apiError.response?.data?.message || "Failed to add medication");
    } finally {
      setSaving(false);
    }
  };

  const approveRequest = async (requestId) => {
    try {
      setSaving(true);
      setError("");
      await api.post(`/doctor/approve/${requestId}`, { note: "Approved by doctor" });
      await loadData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to approve request");
    } finally {
      setSaving(false);
    }
  };

  const rejectRequest = async (requestId) => {
    try {
      setSaving(true);
      setError("");
      await api.post(`/doctor/reject/${requestId}`, { note: "Rejected by doctor" });
      await loadData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to reject request");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel bg-gradient-to-br from-slate-900 to-teal-700 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-mint-200">Doctor Portal</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Assigned Patients & Appointments</h1>
        </section>

        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {loading ? (
          <section className="panel">
            <p className="text-sm text-slate-600">Loading...</p>
          </section>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <article className="panel">
                <p className="text-sm text-slate-500">Assigned Patients</p>
                <p className="font-display text-3xl font-bold text-slate-900">{patients.length}</p>
              </article>
              <article className="panel">
                <p className="text-sm text-slate-500">Appointments</p>
                <p className="font-display text-3xl font-bold text-slate-900">{appointments.length}</p>
              </article>
              <article className="panel">
                <p className="text-sm text-slate-500">Pending Requests</p>
                <p className="font-display text-3xl font-bold text-slate-900">
                  {requests.filter((item) => item.status === "pending").length}
                </p>
              </article>
              <article className="panel sm:col-span-2">
                <p className="text-sm text-slate-500">Quick Action</p>
                <Link to="/doctor/appointments" className="primary-btn mt-2 inline-flex">
                  Manage Appointments
                </Link>
              </article>
            </section>

            <section className="grid gap-6 xl:grid-cols-2">
              <article className="panel">
                <h2 className="section-title">Add Patient Record</h2>
                <form onSubmit={submitRecord} className="space-y-3">
                  <select
                    className="input-field"
                    value={recordForm.patientId}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, patientId: event.target.value }))}
                    required
                  >
                    <option value="">Select patient</option>
                    {patients.map((patient) => (
                      <option key={patient._id} value={patient._id}>
                        {patient.name}
                      </option>
                    ))}
                  </select>
                  <input
                    className="input-field"
                    placeholder="Condition"
                    value={recordForm.condition}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, condition: event.target.value }))}
                    required
                  />
                  <input
                    type="date"
                    className="input-field"
                    value={recordForm.visitDate}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, visitDate: event.target.value }))}
                    required
                  />
                  <textarea
                    className="input-field"
                    rows="3"
                    placeholder="Notes"
                    value={recordForm.notes}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, notes: event.target.value }))}
                  />
                  <button type="submit" className="primary-btn" disabled={saving}>
                    {saving ? "Saving..." : "Add Record"}
                  </button>
                </form>
              </article>

              <article className="panel">
                <h2 className="section-title">Add Medication</h2>
                <form onSubmit={submitMedication} className="space-y-3">
                  <select
                    className="input-field"
                    value={medicationForm.patientId}
                    onChange={(event) =>
                      setMedicationForm((prev) => ({ ...prev, patientId: event.target.value }))
                    }
                    required
                  >
                    <option value="">Select patient</option>
                    {patients.map((patient) => (
                      <option key={patient._id} value={patient._id}>
                        {patient.name}
                      </option>
                    ))}
                  </select>
                  <input
                    className="input-field"
                    placeholder="Medication name"
                    value={medicationForm.medicineName}
                    onChange={(event) =>
                      setMedicationForm((prev) => ({ ...prev, medicineName: event.target.value }))
                    }
                    required
                  />
                  <input
                    className="input-field"
                    placeholder="Dosage"
                    value={medicationForm.dosage}
                    onChange={(event) =>
                      setMedicationForm((prev) => ({ ...prev, dosage: event.target.value }))
                    }
                    required
                  />
                  <input
                    className="input-field"
                    placeholder="Times (09:00,21:00)"
                    value={medicationForm.time}
                    onChange={(event) => setMedicationForm((prev) => ({ ...prev, time: event.target.value }))}
                    required
                  />
                  <button type="submit" className="primary-btn" disabled={saving}>
                    {saving ? "Saving..." : "Add Medication"}
                  </button>
                </form>
              </article>
            </section>

            <section className="panel">
              <h2 className="section-title">Assigned Patients</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {patients.map((patient) => (
                  <div key={patient._id} className="list-card">
                    <p className="font-semibold text-slate-900">{patient.name}</p>
                    <p className="text-sm text-slate-600">{patient.email}</p>
                    <p className="text-sm text-slate-600">Age: {patient.age ?? "-"}</p>
                    <Link to={`/doctor/patients/${patient._id}`} className="mt-2 inline-flex rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white">
                      View Patient Details
                    </Link>
                  </div>
                ))}
                {patients.length === 0 && <p className="text-sm text-slate-500">No assigned patients yet.</p>}
              </div>
            </section>

            <section className="panel">
              <h2 className="section-title">Recent Appointments</h2>
              <div className="space-y-2">
                {appointments.slice(0, 8).map((item) => (
                  <div key={item._id} className="list-card">
                    <p className="font-semibold text-slate-900">{item.user?.name}</p>
                    <p className="text-sm text-slate-600">{toDateTime(item.date)}</p>
                    <p className="text-sm text-slate-600">Reason: {item.reason}</p>
                    <p className="text-xs uppercase tracking-wide text-teal-700">{item.status}</p>
                  </div>
                ))}
                {appointments.length === 0 && <p className="text-sm text-slate-500">No appointments found.</p>}
              </div>
            </section>

            <section className="panel">
              <h2 className="section-title">Patient Requests</h2>
              <div className="space-y-2">
                {requests.length === 0 && <p className="text-sm text-slate-500">No requests found.</p>}
                {requests.map((item) => (
                  <div key={item._id} className="list-card">
                    <p className="font-semibold text-slate-900">
                      {item.userId?.name || "Patient"} • {item.type}
                    </p>
                    <p className="text-sm text-slate-600">Status: {item.status}</p>
                    <p className="text-sm text-slate-700">
                      Details: {JSON.stringify(item.data)}
                    </p>
                    {item.status === "pending" && (
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => approveRequest(item._id)}
                          className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white"
                          disabled={saving}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectRequest(item._id)}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                          disabled={saving}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default DoctorDashboardPage;
