const express = require("express");
const {
  getDashboardStats,
  getAllPatients,
  getAllDoctors,
  approveDoctor,
  getPatientDetails,
  deleteAnyUser,
  updateAnyUser,
  getAllChats,
  getAllAppointments,
  updateAppointment,
  deleteAppointment,
  getAllMedications,
  createMedication,
  updateMedication,
  deleteMedication,
  getActivityLogs,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, allowRoles("super_admin"));

router.get("/dashboard", getDashboardStats);
router.get("/activity-logs", getActivityLogs);

router.get("/all-doctors", getAllDoctors);
router.get("/all-patients", getAllPatients);
router.put("/approve-doctor/:id", approveDoctor);

router.get("/patients", getAllPatients);
router.get("/patient/:id", getPatientDetails);
router.delete("/patient/:id", deleteAnyUser);

router.put("/users/:id", updateAnyUser);
router.delete("/users/:id", deleteAnyUser);

router.get("/chats", getAllChats);

router.get("/appointments", getAllAppointments);
router.put("/appointments/:id", updateAppointment);
router.delete("/appointments/:id", deleteAppointment);

router.get("/medications", getAllMedications);
router.post("/medications", createMedication);
router.put("/medications/:id", updateMedication);
router.delete("/medications/:id", deleteMedication);

module.exports = router;
