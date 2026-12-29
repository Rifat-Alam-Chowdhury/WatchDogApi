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
module.exports = {
  createEndpoint,
  getUserEndpoints,
};
