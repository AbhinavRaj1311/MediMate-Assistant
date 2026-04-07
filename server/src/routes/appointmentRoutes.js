const express = require("express");
const {
  createAppointment,
  getApprovedDoctors,
  getAppointments,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.route("/").post(protect, createAppointment).get(protect, getAppointments);
router.get("/doctors", protect, getApprovedDoctors);
router.route("/:id").put(protect, updateAppointment).delete(protect, deleteAppointment);

module.exports = router;
