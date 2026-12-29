const pool = require("../config/db");

const createEndpoint = async (userId, endpointData) => {
  const { name, url, method = "GET" } = endpointData;

  const result = await pool.query(
    `INSERT INTO monitored_endpoints
            (user_id, name, url, method)
         VALUES ($1, $2, $3, $4)
         RETURNING id, user_id, name, url, method, created_at`,
    [userId, name, url, method],
  );

  return result.rows[0];
};
const getUserEndpoints = async (userId) => {
  const result = await pool.query(
    `SELECT id, name, url, method, created_at
         FROM monitored_endpoints
         WHERE user_id = $1
         ORDER BY created_at DESC`,
    [userId],
  );

  return result.rows;
};
const getEndpointById = async (endpointId, userId) => {
  const result = await pool.query(
    `SELECT id, name, url, method, created_at
         FROM monitored_endpoints
         WHERE id = $1 AND user_id = $2`,
    [endpointId, userId],
  );

  return result.rows[0];
};

const updateEndpoint = async (endpointId, userId, endpointData) => {
  const { name, url, method } = endpointData;

  const result = await pool.query(
    `UPDATE monitored_endpoints
         SET
            name = COALESCE($1, name),
            url = COALESCE($2, url),
            method = COALESCE($3, method)
         WHERE id = $4 AND user_id = $5
         RETURNING id, name, url, method, created_at`,
    [name, url, method, endpointId, userId],
  );

  return result.rows[0];
};

const deleteEndpoint = async (endpointId, userId) => {
  const result = await pool.query(
    `DELETE FROM monitored_endpoints
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
    [endpointId, userId],
  );

  return result.rows[0];
};
module.exports = {
  createEndpoint,
  getUserEndpoints,
  getEndpointById,
  updateEndpoint,
  deleteEndpoint,
};
