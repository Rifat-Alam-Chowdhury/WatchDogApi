const monitoringService = require("../services/monitoringService");
const monitoringQueue = require("../queues/monitoringQueue");

const checkEndpoint = async (req, res, next) => {
  try {
    const result = await monitoringService.checkEndpoint(
      req.params.id,
      req.user.id,
    );

    res.status(200).json({
      success: true,
      message: "Endpoint check completed",
      result,
    });
  } catch (error) {
    next(error);
  }
};

const getMonitoringHistory = async (req, res, next) => {
  try {
    const history = await monitoringService.getMonitoringHistory(
      req.params.id,
      req.user.id,
    );

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    next(error);
  }
};

const scheduleMonitoring = async (req, res, next) => {
  try {
    const endpointId = Number(req.body.endpointId);
    const userId = Number(req.user.id);

    if (!Number.isInteger(endpointId) || endpointId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Valid endpointId is required",
      });
    }
    console.log("Scheduling:", {
      endpointId,
      userId,
    });
    const job = await monitoringQueue.add("check-endpoint", {
      endpointId,
      userId,
    });

    res.status(202).json({
      success: true,
      message: "Monitoring job scheduled",
      jobId: job.id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkEndpoint,
  getMonitoringHistory,
  scheduleMonitoring,
};
