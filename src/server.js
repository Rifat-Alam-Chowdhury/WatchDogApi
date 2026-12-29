require("dotenv").config();

const app = require("./app");
const pool = require("./config/db");
const redis = require("./config/redis");

require("./workers/monitoringWorker");

const { scheduleAllEndpoints } = require("./services/schedulerService");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("Neon PostgreSQL connected!");

    await scheduleAllEndpoints();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

redis.on("connect", () => {
  console.log("Redis connected");
});

redis.on("error", (error) => {
  console.log("Redis error:", error.message);
});

startServer();
