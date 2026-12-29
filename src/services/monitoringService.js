const pool = require("../config/db");
const { performance } = require("perf_hooks");
const { sendAlertEmail } = require("./emailService");

const checkEndpoint = async (endpointId, userId) => {
  const result = await pool.query(
    `SELECT me.id, me.name, me.url, me.method, u.email
     FROM monitored_endpoints me
     JOIN users u ON me.user_id = u.id
     WHERE me.id = $1 AND me.user_id = $2`,
    [endpointId, userId],
  );

  if (result.rows.length === 0) {
    const error = new Error("Endpoint not found");
    error.statusCode = 404;
    throw error;
  }

  const endpoint = result.rows[0];

  const previousResult = await pool.query(
    `SELECT is_up
     FROM monitoring_results
     WHERE endpoint_id = $1
     ORDER BY checked_at DESC
     LIMIT 1`,
    [endpoint.id],
  );

  const previousStatus = previousResult.rows[0]?.is_up;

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

  const statusChanged =
    previousStatus === undefined ? !isUp : previousStatus !== isUp;

  if (statusChanged) {
    const status = isUp ? "UP" : "DOWN";

    try {
      await sendAlertEmail(endpoint.email, endpoint.name, status);

      console.log(`Email alert sent: ${endpoint.name} is ${status}`);
    } catch (error) {
      console.error("Email alert failed:", error.message);
    }
  }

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

const getDashboardSummary = async (userId) => {
  const result = await pool.query(
    `SELECT
       COUNT(DISTINCT me.id) AS total_endpoints,
       COUNT(DISTINCT CASE
         WHEN latest.is_up = true THEN me.id
       END) AS up_endpoints,
       COUNT(DISTINCT CASE
         WHEN latest.is_up = false THEN me.id
       END) AS down_endpoints,
       ROUND(AVG(latest.response_time_ms)) AS avg_response_time
     FROM monitored_endpoints me
     LEFT JOIN LATERAL (
       SELECT is_up, response_time_ms
       FROM monitoring_results
       WHERE endpoint_id = me.id
       ORDER BY checked_at DESC
       LIMIT 1
     ) latest ON true
     WHERE me.user_id = $1`,
    [userId],
  );

  return result.rows[0];
};

const getUptimeStats = async (endpointId, userId) => {
  const result = await pool.query(
    `SELECT
       COUNT(*) AS total_checks,
       COUNT(*) FILTER (WHERE mr.is_up = true) AS successful_checks,
       COUNT(*) FILTER (WHERE mr.is_up = false) AS failed_checks,
       ROUND(
         COUNT(*) FILTER (WHERE mr.is_up = true) * 100.0 /
         NULLIF(COUNT(*), 0),
         2
       ) AS uptime_percentage
     FROM monitoring_results mr
     JOIN monitored_endpoints me
     ON me.id = mr.endpoint_id
     WHERE me.id = $1 AND me.user_id = $2`,
    [endpointId, userId],
  );

  return result.rows[0];
};

const getResponseTimeStats = async (endpointId, userId) => {
  const result = await pool.query(
    `SELECT
       MIN(mr.response_time_ms) AS min_response_time,
       MAX(mr.response_time_ms) AS max_response_time,
       ROUND(AVG(mr.response_time_ms)) AS avg_response_time
     FROM monitoring_results mr
     JOIN monitored_endpoints me
     ON me.id = mr.endpoint_id
     WHERE me.id = $1
       AND me.user_id = $2
       AND mr.response_time_ms IS NOT NULL`,
    [endpointId, userId],
  );

  return result.rows[0];
};

module.exports = {
  checkEndpoint,
  getMonitoringHistory,
  getDashboardSummary,
  getUptimeStats,
  getResponseTimeStats,
};
