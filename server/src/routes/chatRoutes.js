const express = require("express");
const { createChat, getChatHistory, clearChatHistory } = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createChat);
router.get("/history", protect, getChatHistory);
router.delete("/clear", protect, clearChatHistory);

module.exports = router;
