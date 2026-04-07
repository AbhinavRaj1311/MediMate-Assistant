import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";

const toDate = (value) => {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString();
};

const AdminDashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [chatFilters, setChatFilters] = useState({ user: "", startDate: "", endDate: "" });
  const [chatData, setChatData] = useState({ chats: [], symptomAnalysis: {} });
  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/dashboard");
      setDashboard(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load admin dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadChats = useCallback(async (filters = { user: "", startDate: "", endDate: "" }) => {
    setChatLoading(true);
    setError("");

    try {
      const params = {};

      if (filters.user.trim()) {
        params.user = filters.user.trim();
      }

      if (filters.startDate) {
        params.startDate = filters.startDate;
      }

      if (filters.endDate) {
        params.endDate = filters.endDate;
      }

      const response = await api.get("/admin/chats", { params });
      setChatData(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load chats");
    } finally {
      setChatLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    loadChats();
  }, [loadChats, loadDashboard]);

  const statCards = useMemo(() => {
    if (!dashboard?.totals) {
      return [];
    }

    return [
      { label: "Total Users", value: dashboard.totals.users },
      { label: "Total Patients", value: dashboard.totals.patients },
      { label: "Total Doctors", value: dashboard.totals.doctors },
      { label: "Pending Doctors", value: dashboard.totals.pendingDoctors },
      { label: "Total Appointments", value: dashboard.totals.appointments },
      { label: "Total Chats", value: dashboard.totals.chats },
      { label: "Total Medications", value: dashboard.totals.medications },
    ];
  }, [dashboard]);

  const handleFilterChange = (event) => {
    setChatFilters((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleFilterSubmit = async (event) => {
    event.preventDefault();
    await loadChats(chatFilters);
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm text-slate-600">Loading admin dashboard...</p>
        </main>
      </div>
    );
  }

  return (
    <div>
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="panel bg-gradient-to-br from-slate-900 to-teal-700 text-white">
          <p className="text-xs uppercase tracking-[0.25em] text-mint-200">Super Admin Doctor Panel</p>
          <h1 className="mt-2 font-display text-3xl font-bold">System Control Center</h1>
          <p className="mt-2 text-sm text-mint-100">Monitor patients, chats, appointments, medications, and activity.</p>
        </section>

        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {statCards.map((stat) => (
            <article key={stat.label} className="panel">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-1 font-display text-3xl font-bold text-slate-900">{stat.value}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <article className="panel">
            <h2 className="section-title">Recent Chats</h2>
            <div className="space-y-3">
              {(dashboard?.recentChats || []).map((chat) => (
                <div key={chat._id} className="list-card">
                  <p className="text-xs text-slate-500">{chat.user?.name} • {chat.user?.email}</p>
                  <p className="mt-1 text-sm text-slate-800">Q: {chat.message}</p>
                  <p className="mt-1 text-sm text-slate-700">A: {chat.response}</p>
                  <p className="mt-1 text-xs text-slate-500">{toDate(chat.createdAt)}</p>
                </div>
              ))}
              {(dashboard?.recentChats || []).length === 0 && (
                <p className="text-sm text-slate-500">No chat data available.</p>
              )}
            </div>
          </article>

          <article className="panel">
            <h2 className="section-title">System Activity Logs</h2>
            <div className="space-y-3">
              {(dashboard?.activityLogs || []).map((log) => (
                <div key={log._id} className="list-card">
                  <p className="text-sm font-semibold text-slate-900">{log.action}</p>
                  <p className="text-xs text-slate-500">
                    Actor: {log.actor?.name || "System"} | Target: {log.targetUser?.email || "-"}
                  </p>
                  <p className="text-xs text-slate-500">{toDate(log.createdAt)}</p>
                </div>
              ))}
              {(dashboard?.activityLogs || []).length === 0 && (
                <p className="text-sm text-slate-500">No activity logs recorded.</p>
              )}
            </div>
          </article>
        </section>

        <section className="panel">
          <h2 className="section-title">Chat Monitoring & Symptom Analysis</h2>

          <form onSubmit={handleFilterSubmit} className="grid gap-3 md:grid-cols-4">
            <input
              name="user"
              value={chatFilters.user}
              onChange={handleFilterChange}
              placeholder="Filter by user ID"
              className="input-field"
            />
            <input
              type="date"
              name="startDate"
              value={chatFilters.startDate}
              onChange={handleFilterChange}
              className="input-field"
            />
            <input
              type="date"
              name="endDate"
              value={chatFilters.endDate}
              onChange={handleFilterChange}
              className="input-field"
            />
            <button type="submit" className="primary-btn" disabled={chatLoading}>
              {chatLoading ? "Loading..." : "Apply Filters"}
            </button>
          </form>

          <div className="mt-5 grid gap-5 xl:grid-cols-2">
            <div>
              <h3 className="mb-3 font-display text-lg font-semibold text-slate-900">Symptom Counts</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {Object.keys(chatData.symptomAnalysis || {}).length === 0 && (
                  <p className="text-sm text-slate-500">No symptom trends found for selected filters.</p>
                )}
                {Object.entries(chatData.symptomAnalysis || {}).map(([symptom, count]) => (
                  <div key={symptom} className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                    <span className="font-semibold capitalize">{symptom}</span>: {count}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-lg font-semibold text-slate-900">Filtered Conversations</h3>
              <div className="max-h-[22rem] space-y-3 overflow-y-auto pr-2">
                {(chatData.chats || []).map((chat) => (
                  <div key={chat._id} className="list-card">
                    <p className="text-xs text-slate-500">{chat.user?.name} • {toDate(chat.createdAt)}</p>
                    <p className="mt-1 text-sm text-slate-800">Q: {chat.message}</p>
                    <p className="mt-1 text-sm text-slate-700">A: {chat.response}</p>
                  </div>
                ))}
                {(chatData.chats || []).length === 0 && (
                  <p className="text-sm text-slate-500">No conversations found.</p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboardPage;
