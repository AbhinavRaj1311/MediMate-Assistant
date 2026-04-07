const express = require("express");
const {
  createMedication,
  getMedications,
  getDueReminders,
  updateMedication,
  deleteMedication,
} = require("../controllers/medicationController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router
  .route("/")
  .post(protect, allowRoles("doctor", "super_admin"), createMedication)
  .get(protect, allowRoles("patient"), getMedications);
router.get("/reminders", protect, allowRoles("patient"), getDueReminders);
router
  .route("/:id")
  .put(protect, allowRoles("doctor", "super_admin"), updateMedication)
  .delete(protect, allowRoles("doctor", "super_admin"), deleteMedication);

module.exports = router;
