import { useEffect, useMemo, useRef } from "react";

const ChatUI = ({ messages, input, setInput, onSend, sending, disabled = false }) => {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const orderedMessages = useMemo(() => {
    return [...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }, [messages]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await onSend();
  };

  return (
    <div className="grid h-[calc(100vh-11rem)] grid-rows-[1fr_auto] gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:p-6">
      <div className="space-y-5 overflow-y-auto pr-2">
        {orderedMessages.length === 0 && (
          <div className="rounded-2xl bg-mint-100 p-4 text-sm text-slate-700">
            Ask about symptoms, medications, appointments, or records.
          </div>
        )}

        {orderedMessages.map((chat) => (
          <div key={chat._id || `${chat.createdAt}-${chat.message}`} className="space-y-2">
            <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-slate-900 px-4 py-3 text-sm text-white">
              {chat.message}
            </div>
            <div className="mr-auto max-w-[80%] rounded-2xl rounded-bl-md bg-mint-100 px-4 py-3 text-sm text-slate-800">
              <p>{chat.response}</p>
            </div>
          </div>
        ))}

        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type your health question..."
          disabled={sending || disabled}
          className="h-12 w-full rounded-2xl border border-slate-300 px-4 text-sm text-slate-800 outline-none transition focus:border-teal-600"
        />
        <button
          type="submit"
          disabled={sending || disabled}
          className="h-12 rounded-2xl bg-teal-600 px-6 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-teal-300"
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
};

export default ChatUI;
