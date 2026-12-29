const { Worker } = require("bullmq");
const redis = require("../config/redis");
const monitoringService = require("../services/monitoringService");

const worker = new Worker(
  "monitoring",
  async (job) => {
    const { endpointId, userId } = job.data;

    return await monitoringService.checkEndpoint(endpointId, userId);
  },
  {
    connection: redis,
  },
);

worker.on("completed", (job) => {
  console.log(`Monitoring job ${job.id} completed`);
});

worker.on("failed", (job, error) => {
  console.log(`Monitoring job ${job.id} failed:`, error.message);
});

module.exports = worker;
