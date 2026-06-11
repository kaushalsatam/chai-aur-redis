import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_DATA || "redis://localhost:6379");

function queueEmailKey(to, from) {
  return `queue:${to}:${from}:Email`;
}

app.post("/emails", async (req, res) => {
  const email = {
    to: req.body.to,
    from: req.body.from,
    subject: req.body.subject,
    body: req.body.body,
    createdAt: new Date().toISOString(),
  };

  await redis.lpush(
    queueEmailKey(req.body.to, req.body.from),
    JSON.stringify(email),
  );
  return res.json({ queued: true, email });
});

app.get("/process/:to/:from/email", async (req, res) => {
  const rawJob = await redis.rpop(
    queueEmailKey(req.params.to, req.params.from),
  );
  if (!rawJob) {
    return res.json({ message: "No jobs in the queue!" });
  }
  const job = JSON.parse(rawJob);
  return res.json({ message: "Email sent!", job });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
