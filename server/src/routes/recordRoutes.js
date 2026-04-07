const express = require("express");
const { addRecord, updateRecord } = require("../controllers/recordController");
const { protect } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.post("/", protect, allowRoles("doctor", "super_admin"), addRecord);
router.put("/:recordId", protect, allowRoles("doctor", "super_admin"), updateRecord);

module.exports = router;
