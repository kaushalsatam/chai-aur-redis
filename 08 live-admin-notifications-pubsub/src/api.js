import express from "express";
import Redis from "ioredis";

const app = express();

app.use(express.json());

const publisher = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.post("/publish", async (req, res) => {
  const payload = {
    to: req.body.to,
    from: req.body.from,
    subject: req.body.subject,
    body: req.body.body,
    createdAt: new Date().toISOString(),
  };
  const receivers = await publisher.publish(
    "notifications",
    JSON.stringify(payload),
  );
  return res.json({ message: `Email published to ${receivers} subscribers` });
});

app.listen(3000, () => {
  console.log("Server is running at port 3000");
});
