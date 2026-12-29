const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/authMiddleware");
const monitoringController = require("../controllers/monitoringController");

router.use(authMiddleware);

router.post("/:id/check", monitoringController.checkEndpoint);
router.get("/:id/history", monitoringController.getMonitoringHistory);
router.post("/schedule", monitoringController.scheduleMonitoring);
router.get("/dashboard", monitoringController.getDashboardSummary);
router.get("/:id/uptime", monitoringController.getUptimeStats);
router.get("/:id/response-time", monitoringController.getResponseTimeStats);
module.exports = router;
