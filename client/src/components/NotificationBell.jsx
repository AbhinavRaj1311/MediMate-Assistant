import { useEffect, useState } from "react";
import api from "../api/axiosInstance";

const toDateTime = (value) => (value ? new Date(value).toLocaleString() : "-");

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadNotifications = async () => {
    try {
      const response = await api.get("/notifications");
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch {
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const markOneRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await loadNotifications();
    } catch {
      // no-op in UI
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      await loadNotifications();
    } catch {
      // no-op in UI
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-white"
      >
        Notifications
        {unreadCount > 0 && (
          <span className="absolute -right-2 -top-2 rounded-full bg-red-500 px-1.5 py-0.5 text-xs font-bold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-96 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-soft">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-900">Notifications</p>
            <button
              type="button"
              onClick={markAllRead}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Mark all read
            </button>
          </div>

          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {loading && <p className="text-sm text-slate-500">Loading...</p>}
            {!loading && notifications.length === 0 && (
              <p className="text-sm text-slate-500">No notifications yet.</p>
            )}

            {notifications.map((item) => (
              <button
                type="button"
                key={item._id}
                onClick={() => markOneRead(item._id)}
                className={`w-full rounded-xl border px-3 py-2 text-left transition ${
                  item.isRead ? "border-slate-200 bg-slate-50" : "border-teal-200 bg-teal-50"
                }`}
              >
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="mt-1 text-xs text-slate-700">{item.message}</p>
                <p className="mt-1 text-[11px] text-slate-500">{toDateTime(item.createdAt)}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
