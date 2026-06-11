import { Worker } from "bullmq";
import { connection } from "./queue.js";

const worker = new Worker(
  "emails",
  async (job) => {
    console.log("Email job processing", job.id, job.name, job.data);
    await new Promise((resolve) => setTimeout(resolve, 5000));
  },
  { connection },
);

worker.on("completed", (job) => {
  console.log("Job processing completed", job.id);
});

worker.on("failed", (job) => {
  console.log("Job processing failed", job.id);
});
