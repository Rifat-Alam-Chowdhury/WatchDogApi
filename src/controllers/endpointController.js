const endpointService = require("../services/endpointService");

const createEndpoint = async (req, res, next) => {
  try {
    const endpoint = await endpointService.createEndpoint(
      req.user.id,
      req.body,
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
module.exports = {
  createEndpoint,
  getUserEndpoints,
};
