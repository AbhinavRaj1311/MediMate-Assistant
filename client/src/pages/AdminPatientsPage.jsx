import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const toDate = (value) => (value ? new Date(value).toLocaleDateString() : "-");

const AdminPatientsPage = () => {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPatients = async (searchTerm = "") => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/patients", {
        params: searchTerm.trim() ? { search: searchTerm.trim() } : {},
      });
      setPatients(response.data || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load patients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleSearchSubmit = async (event) => {
    event.preventDefault();
    await loadPatients(search);
  };

  const handleDelete = async (patientId) => {
    const confirmed = window.confirm("Delete this patient and all related records?");

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/admin/patient/${patientId}`);
      await loadPatients(search);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to delete patient");
    }
  };

  return (
    <div>
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel">
          <h1 className="font-display text-2xl font-bold text-slate-900">Patient Management</h1>
          <p className="mt-1 text-sm text-slate-600">Search and manage all patient accounts in the system.</p>

          <form onSubmit={handleSearchSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email"
              className="input-field"
            />
            <button type="submit" className="primary-btn sm:w-44">
              Search
            </button>
          </form>

          {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        </section>

        <section className="panel overflow-x-auto">
          {loading ? (
            <p className="text-sm text-slate-600">Loading patients...</p>
          ) : (
            <table className="w-full min-w-[760px] table-auto border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3">Name</th>
                  <th className="py-3">Email</th>
                  <th className="py-3">Age</th>
                  <th className="py-3">Gender</th>
                  <th className="py-3">Registered</th>
                  <th className="py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => (
                  <tr key={patient._id} className="border-b border-slate-100">
                    <td className="py-3 text-slate-900">{patient.name}</td>
                    <td className="py-3">{patient.email}</td>
                    <td className="py-3">{patient.age ?? "-"}</td>
                    <td className="py-3 capitalize">{patient.gender || "-"}</td>
                    <td className="py-3">{toDate(patient.createdAt)}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/patients/${patient._id}`)}
                          className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          View Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(patient._id)}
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

          {!loading && patients.length === 0 && (
            <p className="mt-4 text-sm text-slate-500">No patients found.</p>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminPatientsPage;
