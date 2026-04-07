import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import ChatUI from "../components/ChatUI";
import VoiceInputButton from "../components/VoiceInputButton";
import api from "../api/axiosInstance";

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");
  const [appointmentNotice, setAppointmentNotice] = useState("");

  const loadHistory = async () => {
    setLoadingHistory(true);
    setError("");

    try {
      const response = await api.get("/chat/history");
      const history = response.data || [];
      setMessages(history.reverse());
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load chat history");
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const sendMessage = async (providedMessage) => {
    const messageToSend = (providedMessage || input).trim();

    if (!messageToSend) {
      return;
    }

    setSending(true);
    setError("");
    setAppointmentNotice("");

    try {
      const response = await api.post("/chat", { message: messageToSend });
      setMessages((prev) => [...prev, response.data.chat]);

      if (response.data.appointmentCreated) {
        setAppointmentNotice(response.data.chat?.response || "Appointment booked successfully.");
        localStorage.setItem("appointments:lastUpdate", Date.now().toString());
        window.dispatchEvent(new CustomEvent("appointments:refresh"));
      }

      setInput("");
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const clearChat = async () => {
    const previous = messages;
    setMessages([]);
    setClearing(true);
    setError("");

    try {
      await api.delete("/chat/clear");
    } catch (apiError) {
      setMessages(previous);
      setError(apiError.response?.data?.message || "Failed to clear chat history");
    } finally {
      setClearing(false);
    }
  };

  const handleVoiceTranscript = async (transcript) => {
    setInput(transcript);
    await sendMessage(transcript);
  };

  return (
    <div>
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Health Assistant Chat</h1>
            <p className="text-sm text-slate-600">
              Ask your health questions. The assistant responds using AI only.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearChat}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-300"
              disabled={sending || clearing || messages.length === 0}
            >
              {clearing ? "Clearing..." : "Clear Chat"}
            </button>
            <VoiceInputButton onTranscript={handleVoiceTranscript} disabled={sending || clearing} />
          </div>
        </section>

        {sending && (
          <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-sm text-teal-700">
            AI is generating a response...
          </p>
        )}

        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {appointmentNotice && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {appointmentNotice}
          </p>
        )}

        {loadingHistory ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-soft">
            Loading chat history...
          </div>
        ) : (
          <ChatUI
            messages={messages}
            input={input}
            setInput={setInput}
            onSend={sendMessage}
            sending={sending}
            disabled={clearing}
          />
        )}
      </main>
    </div>
  );
};

export default ChatPage;
