const { Queue } = require("bullmq");
const redis = require("../config/redis");

const monitoringQueue = new Queue("monitoring", {
  connection: redis,
});

module.exports = monitoringQueue;
