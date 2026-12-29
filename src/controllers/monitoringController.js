const monitoringService = require("../services/monitoringService");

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

module.exports = { checkEndpoint, getMonitoringHistory };
