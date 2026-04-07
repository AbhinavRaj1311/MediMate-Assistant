const Chat = require("../models/Chat");
const { generateChatResponse } = require("../services/chatService");
const { createAppointmentFromChat } = require("./appointmentController");

const tryParseJson = (value) => {
  try {
    return JSON.parse(value);
  } catch (_error) {
    return null;
  }
};

const parseStructuredAiResponse = (rawResponse) => {
  if (!rawResponse || typeof rawResponse !== "string") {
    return null;
  }

  const trimmed = rawResponse.trim();
  const withoutFence = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/, "")
    .trim();

  const candidates = [withoutFence];
  const firstBrace = withoutFence.indexOf("{");
  const lastBrace = withoutFence.lastIndexOf("}");

  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(withoutFence.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    const direct = tryParseJson(candidate);
    if (direct && typeof direct === "object") {
      return direct;
    }

    const normalized = candidate
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*:)/g, '$1"$2"$3')
      .replace(/'([^']*)'/g, (_match, group) => `"${group.replace(/"/g, '\\"')}"`);

    const fallback = tryParseJson(normalized);
    if (fallback && typeof fallback === "object") {
      return fallback;
    }
  }

  return null;
};

const createChat = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      res.status(400);
      throw new Error("Message is required");
    }

    const userMessage = message.trim();
    const { response, source } = await generateChatResponse(userMessage);
    const structured = parseStructuredAiResponse(response);
    const intent = typeof structured?.intent === "string" ? structured.intent.trim().toLowerCase() : "";

    let responseText = response;
    let createdAppointment = null;

    if (intent === "appointment") {
      const appointmentDate = typeof structured.date === "string" ? structured.date.trim() : "";
      const appointmentTime = typeof structured.time === "string" ? structured.time.trim() : "";

      if (appointmentDate && appointmentTime) {
        try {
          createdAppointment = await createAppointmentFromChat({
            userId: req.user._id,
            message: userMessage,
            requestedDate: appointmentDate,
            requestedTime: appointmentTime,
            confirmationMessage: structured.message,
          });

          responseText =
            typeof structured.message === "string" && structured.message.trim()
              ? structured.message.trim()
              : `Your appointment has been scheduled for ${appointmentDate} at ${appointmentTime}.`;
        } catch (appointmentError) {
          console.error(`AI appointment creation failed: ${appointmentError.message}`);
          responseText =
            typeof structured.message === "string" && structured.message.trim()
              ? structured.message.trim()
              : "I understood your appointment request, but could not create it automatically.";
        }
      } else if (typeof structured.message === "string" && structured.message.trim()) {
        responseText = structured.message.trim();
      } else {
        responseText = "I can help with appointment booking. Please share a preferred date and time.";
      }
    } else if (
      intent === "chat" &&
      typeof structured.message === "string" &&
      structured.message.trim()
    ) {
      responseText = structured.message.trim();
    }

    const chat = await Chat.create({
      userId: req.user._id,
      user: req.user._id,
      message: userMessage,
      response: responseText,
      source,
    });

    res.status(201).json({
      message: "Chat response generated",
      chat,
      appointmentCreated: Boolean(createdAppointment),
      appointment: createdAppointment,
    });
  } catch (error) {
    next(error);
  }
};

const getChatHistory = async (req, res, next) => {
  try {
    const history = await Chat.find({ $or: [{ userId: req.user._id }, { user: req.user._id }] }).sort({ createdAt: -1 });

    res.status(200).json(history);
  } catch (error) {
    next(error);
  }
};

const clearChatHistory = async (req, res, next) => {
  try {
    await Chat.deleteMany({ $or: [{ userId: req.user._id }, { user: req.user._id }] });
    res.status(200).json({ message: "Chat history cleared" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createChat, getChatHistory, clearChatHistory };
