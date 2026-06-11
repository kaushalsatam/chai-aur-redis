import express from "express";
import { emailQueue } from "./queue.js";

const app = express();
app.use(express.json());

app.post("/email", async (req, res) => {
  const job = await emailQueue.add(
    "send-email",
    {
      to: req.body.to,
      from: req.body.from,
      subject: req.body.subject,
      body: req.body.body,
    },
    {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
    },
  );

  return res.json({ message: "Email added to the job queue!", jobId: job.id });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
