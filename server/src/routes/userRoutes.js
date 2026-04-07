const express = require("express");
const {
  getProfile,
  getPatientRecords,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/profile", protect, getProfile);

router.route("/records").get(protect, allowRoles("patient"), getPatientRecords);

module.exports = router;
