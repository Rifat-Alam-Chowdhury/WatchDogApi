const pool = require("../config/db");
const { performance } = require("perf_hooks");

const checkEndpoint = async (endpointId, userId) => {
  const result = await pool.query(
    `SELECT id, url, method
         FROM monitored_endpoints
         WHERE id = $1 AND user_id = $2`,
    [endpointId, userId],
  );

  if (result.rows.length === 0) {
    const error = new Error("Endpoint not found");
    error.statusCode = 404;
    throw error;
  }

  const endpoint = result.rows[0];

  let isUp = false;
  let statusCode = null;
  let responseTime = null;
  let errorMessage = null;

  const startTime = performance.now();

  try {
    const response = await fetch(endpoint.url, {
      method: endpoint.method,
      signal: AbortSignal.timeout(10000),
      redirect: "manual",
    });

    responseTime = Math.round(performance.now() - startTime);
    statusCode = response.status;

    isUp = statusCode >= 200 && statusCode < 400;

    if (!isUp) {
      errorMessage = `HTTP ${statusCode}`;
    }
  } catch (error) {
    responseTime = Math.round(performance.now() - startTime);
    errorMessage = error.message;
  }

  const savedResult = await pool.query(
    `INSERT INTO monitoring_results
            (endpoint_id, is_up, status_code, response_time_ms, error_message)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
    [endpoint.id, isUp, statusCode, responseTime, errorMessage],
  );

  return savedResult.rows[0];
};
const getMonitoringHistory = async (endpointId, userId) => {
  const result = await pool.query(
    `SELECT mr.*
         FROM monitoring_results mr
         JOIN monitored_endpoints me
         ON mr.endpoint_id = me.id
         WHERE me.id = $1 AND me.user_id = $2
         ORDER BY mr.checked_at DESC`,
    [endpointId, userId],
  );

  return result.rows;
};
module.exports = { checkEndpoint, getMonitoringHistory };
