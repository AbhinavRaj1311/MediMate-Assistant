import { useRef, useState } from "react";

const VoiceInputButton = ({ onTranscript, disabled = false }) => {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);

  const getSpeechErrorMessage = (errorCode) => {
    switch (errorCode) {
      case "not-allowed":
      case "service-not-allowed":
        return "Microphone permission is blocked. Please allow mic access in browser settings and try again.";
      case "audio-capture":
        return "No microphone was detected. Check your mic connection and browser input device.";
      case "network":
        return "Speech service network error. Check internet and retry.";
      case "no-speech":
        return "No speech detected. Please speak clearly and try again.";
      case "aborted":
        return "Voice capture was stopped.";
      default:
        return "Could not capture voice. Please try again.";
    }
  };

  const requestMicrophonePermission = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
  };

  const startListening = async () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    if (!window.isSecureContext && window.location.hostname !== "localhost") {
      setError("Voice input requires HTTPS (or localhost). Open the app on a secure origin.");
      return;
    }

    try {
      setError("");
      await requestMicrophonePermission();

      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onstart = () => setIsListening(true);

      recognition.onresult = (event) => {
        const text = event.results?.[0]?.[0]?.transcript?.trim();

        if (text) {
          onTranscript(text);
        }
      };

      recognition.onerror = (event) => {
        setError(getSpeechErrorMessage(event.error));
      };

      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setError("Microphone access is required. Please allow access and try again.");
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={isListening ? stopListening : startListening}
        disabled={disabled}
        className={`rounded-full px-4 py-2 text-sm font-semibold text-white transition ${
          isListening ? "bg-slate-800 hover:bg-slate-900" : "bg-teal-600 hover:bg-teal-700"
        } disabled:cursor-not-allowed disabled:bg-slate-400`}
      >
        {isListening ? "Stop Listening" : "Voice Input"}
      </button>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default VoiceInputButton;
