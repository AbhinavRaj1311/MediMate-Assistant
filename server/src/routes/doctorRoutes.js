const express = require("express");
const {
  registerDoctor,
  getAssignedPatients,
  getPatientDetailsForDoctor,
  getDoctorAppointments,
  approveAppointment,
  updateAppointmentByDoctor,
  getDoctorRequests,
  approvePatientRequest,
  rejectPatientRequest,
} = require("../controllers/doctorController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/register", registerDoctor);

router.get("/patients", protect, allowRoles("doctor", "super_admin"), getAssignedPatients);
router.get("/patients/:id", protect, allowRoles("doctor", "super_admin"), getPatientDetailsForDoctor);
router.get("/appointments", protect, allowRoles("doctor", "super_admin"), getDoctorAppointments);
router.put(
  "/approve-appointment/:id",
  protect,
  allowRoles("doctor", "super_admin"),
  approveAppointment
);
router.put(
  "/update-appointment/:id",
  protect,
  allowRoles("doctor", "super_admin"),
  updateAppointmentByDoctor
);
router.get("/requests", protect, allowRoles("doctor", "super_admin"), getDoctorRequests);
router.post("/approve/:id", protect, allowRoles("doctor", "super_admin"), approvePatientRequest);
router.post("/reject/:id", protect, allowRoles("doctor", "super_admin"), rejectPatientRequest);

module.exports = router;
