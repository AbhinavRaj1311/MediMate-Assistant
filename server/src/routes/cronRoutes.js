const express = require("express");
const { checkAndSendMedicationReminders } = require("../config/scheduler");

const router = express.Router();

router.get("/medications", async (req, res) => {
  try {
    console.log("Executing medication reminder check via Cron Endpoint...");
    await checkAndSendMedicationReminders();
    res.status(200).json({ success: true, message: "Medication checks completed" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
