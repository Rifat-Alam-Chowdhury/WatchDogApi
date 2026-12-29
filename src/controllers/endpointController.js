const endpointService = require("../services/endpointService");
const monitoringQueue = require("../queues/monitoringQueue");

const createEndpoint = async (req, res, next) => {
  try {
    const endpoint = await endpointService.createEndpoint(
      req.user.id,
      req.body,
    );

    await monitoringQueue.upsertJobScheduler(
      `endpoint-${endpoint.id}`,
      { every: 5 * 60 * 1000 },
      {
        name: "check-endpoint",
        data: {
          endpointId: Number(endpoint.id),
          userId: Number(req.user.id),
        },
      },
    );

    res.status(201).json({
      success: true,
      message: "Endpoint registered successfully",
      endpoint,
    });
  } catch (error) {
    next(error);
  }
};

const getUserEndpoints = async (req, res, next) => {
  try {
    const endpoints = await endpointService.getUserEndpoints(req.user.id);

    res.status(200).json({
      success: true,
      count: endpoints.length,
      endpoints,
    });
  } catch (error) {
    next(error);
  }
};

const getEndpointById = async (req, res, next) => {
  try {
    const endpoint = await endpointService.getEndpointById(
      req.params.id,
      req.user.id,
    );

    if (!endpoint) {
      return res.status(404).json({
        success: false,
        message: "Endpoint not found",
      });
    }

    res.status(200).json({ success: true, endpoint });
  } catch (error) {
    next(error);
  }
};

const updateEndpoint = async (req, res, next) => {
  try {
    const endpoint = await endpointService.updateEndpoint(
      req.params.id,
      req.user.id,
      req.body,
    );

    if (!endpoint) {
      return res.status(404).json({
        success: false,
        message: "Endpoint not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Endpoint updated successfully",
      endpoint,
    });
  } catch (error) {
    next(error);
  }
};

const deleteEndpoint = async (req, res, next) => {
  try {
    const endpoint = await endpointService.deleteEndpoint(
      req.params.id,
      req.user.id,
    );

    if (!endpoint) {
      return res.status(404).json({
        success: false,
        message: "Endpoint not found",
      });
    }

    await monitoringQueue.removeJobScheduler(`endpoint-${endpoint.id}`);

    res.status(200).json({
      success: true,
      message: "Endpoint deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEndpoint,
  getUserEndpoints,
  getEndpointById,
  updateEndpoint,
  deleteEndpoint,
};
