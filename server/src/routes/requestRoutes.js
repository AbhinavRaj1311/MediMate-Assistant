const express = require("express");
const {
  createRecordRequest,
  createMedicationRequest,
  getMyRequests,
} = require("../controllers/requestController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(protect, allowRoles("patient"));
router.post("/record", createRecordRequest);
router.post("/medication", createMedicationRequest);
router.get("/my", getMyRequests);

module.exports = router;
