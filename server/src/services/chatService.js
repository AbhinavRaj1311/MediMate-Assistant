const axios = require("axios");

const AI_UNAVAILABLE_MESSAGE =
  "Sorry, AI service is temporarily unavailable. Please try again.";
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

const getStructuredSystemPrompt = () => {
  const today = new Date().toISOString().slice(0, 10);

  return [
    "You are a healthcare assistant chatbot.",
    `Today's date is ${today}.`,
    "If the user wants to book an appointment, return JSON in this format ONLY:",
    '{"intent":"appointment","date":"YYYY-MM-DD","time":"HH:mm","message":"confirmation message"}',
    "If not appointment, return:",
    '{"intent":"chat","message":"normal response"}',
    "Return strictly valid JSON with double quotes and no extra text.",
  ].join("\n");
};

const getApiKey = () => {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    throw new Error("Missing GROQ_API_KEY in .env");
  }

  return key.trim();
};

const callExternalAI = async (message) => {
  const apiKey = getApiKey();

  const response = await axios.post(
    GROQ_API_URL,
    {
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: getStructuredSystemPrompt(),
        },
        {
          role: "user",
          content: message,
        },
      ],
      temperature: 0.2,
      max_tokens: 300,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 15000,
    }
  );

  return response?.data?.choices?.[0]?.message?.content?.trim() || null;
};

const generateChatResponse = async (message) => {
  try {
    const aiResponse = await callExternalAI(message);

    return {
      response: aiResponse || AI_UNAVAILABLE_MESSAGE,
      source: "AI",
    };
  } catch (error) {
    const providerError =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message;
    console.error(`Groq AI request failed: ${providerError}`);

    return {
      response: AI_UNAVAILABLE_MESSAGE,
      source: "AI",
    };
  }
};

module.exports = { generateChatResponse };