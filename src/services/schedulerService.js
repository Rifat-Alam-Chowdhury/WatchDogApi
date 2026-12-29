const pool = require("../config/db");
const monitoringQueue = require("../queues/monitoringQueue");

const scheduleAllEndpoints = async () => {
  const result = await pool.query(
    "SELECT id, user_id FROM monitored_endpoints",
  );

  for (const endpoint of result.rows) {
    await monitoringQueue.upsertJobScheduler(
      `endpoint-${endpoint.id}`,
      {
        every: 5 * 60 * 1000,
      },
      {
        name: "check-endpoint",
        data: {
          endpointId: endpoint.id,
          userId: endpoint.user_id,
        },
      },
    );
  }

  console.log("Automatic monitoring schedules registered");
};

module.exports = { scheduleAllEndpoints };
