import express from "express";
import Redis from "ioredis";
import mongoose from "mongoose";

const app = express();

app.get("/redis", async (req, res) => {
  const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");
  const ping = await redis.ping();
  return res.json({
    redis: ping,
  });
});

app.get("/mongo", async (req, res) => {
  const url =
    process.env.MONGO_URL || "mongodb://localhost:27017/chai_aur_redis";
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(url);
  }
  return res.json({
    mongo: "Connected",
    database: mongoose.connection.name,
  });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
