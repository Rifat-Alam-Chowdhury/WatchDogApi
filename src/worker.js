require("dotenv").config();

const pool = require("./config/db");
const redis = require("./config/redis");

require("./workers/monitoringWorker");

const { scheduleAllEndpoints } = require("./services/schedulerService");

const startWorker = async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("Neon PostgreSQL connected!");

    await redis.ping();
    console.log("Redis connected!");

    await scheduleAllEndpoints();

    console.log("Monitoring worker is running!");
  } catch (error) {
    console.error("Worker startup failed:", error.message);
    process.exit(1);
  }
};

startWorker();
