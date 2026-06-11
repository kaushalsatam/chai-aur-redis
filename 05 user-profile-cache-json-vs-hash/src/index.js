import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

function jsonKey(userId) {
  return `user:${userId}:json`;
}

function hashKey(userId) {
  return `user:${userId}:hash`;
}

app.post("/user/:userId/json", async (req, res) => {
  await redis.set(jsonKey(req.params.userId), JSON.stringify(req.body));
  return res.json({ storedIn: "json" });
});

app.post("/user/:userId/hash", async (req, res) => {
  await redis.hset(hashKey(req.params.userId), req.body);
  return res.json({ storedIn: "hash" });
});

app.get("/user/:userId/json", async (req, res) => {
  const raw = await redis.get(jsonKey(req.params.userId));
  return res.json({ user: raw ? JSON.parse(raw) : null });
});

app.get("/user/:userId/hash", async (req, res) => {
  const raw = await redis.hgetall(hashKey(req.params.userId));
  return res.json({ user: raw });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
