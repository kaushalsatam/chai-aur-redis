import express from "express";
import Redis from "ioredis";

const app = express();

const BANNER_KEY = "app:banner";

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

app.get("/banner", async (req, res) => {
  const banner_message = await redis.get(BANNER_KEY);
  return res.json({
    message: banner_message,
  });
});

app.post("/banner", async (req, res) => {
  await redis.set(BANNER_KEY, req.body.message);
  return res.json({ success: true });
});

app.delete("/banner", async (req, res) => {
  await redis.del(BANNER_KEY);
  return res.json({ success: true });
});

app.get("/banner/exists", async (req, res) => {
  const exists = await redis.exists(BANNER_KEY);
  return res.json({ success: Boolean(exists) });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
