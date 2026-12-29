const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const monitoringController = require("../controllers/monitoringController");

router.use(authMiddleware);

router.post("/:id/check", monitoringController.checkEndpoint);
router.get("/:id/history", monitoringController.getMonitoringHistory);
router.post("/schedule", monitoringController.scheduleMonitoring);
module.exports = router;
