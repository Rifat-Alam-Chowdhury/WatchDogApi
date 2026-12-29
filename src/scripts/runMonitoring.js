require("dotenv").config();

const pool = require("../config/db");
const monitoringService = require("../services/monitoringService");

const runMonitoring = async () => {
  try {
    const result = await pool.query(
      "SELECT id, user_id FROM monitored_endpoints",
    );

    console.log(`Found ${result.rows.length} endpoints`);

    for (const endpoint of result.rows) {
      try {
        const check = await monitoringService.checkEndpoint(
          endpoint.id,
          endpoint.user_id,
        );

        console.log(`Endpoint ${endpoint.id}: ${check.is_up ? "UP" : "DOWN"}`);
      } catch (error) {
        console.error(`Endpoint ${endpoint.id}:`, error.message);
      }
    }
  } finally {
    await pool.end();
  }
};

runMonitoring().catch((error) => {
  console.error("Monitoring execution failed:", error);
  process.exit(1);
});
