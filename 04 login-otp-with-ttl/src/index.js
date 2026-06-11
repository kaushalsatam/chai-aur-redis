import express from "express";
import Redis from "ioredis";

const app = express();

app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

function otpKey(mobileNo) {
  return `otp:${mobileNo}`;
}

app.get("/otp/:mobileNo", async (req, res) => {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  await redis.set(otpKey(req.params.mobileNo), otp, "EX", 30);
  return res.json({
    otp: otp,
  });
});

app.post("/otp/verify", async (req, res) => {
  const { otp, mobileNo } = req.body;
  const storedOtp = await redis.get(otpKey(mobileNo));
  if (otp === storedOtp) {
    await redis.del(otpKey(mobileNo));
    return res.status(201).json({
      success: true,
      message: "OTP verified successfully!",
    });
  } else {
    return res.status(401).json({
      success: false,
      message: "Invalid OTP or OTP expired!",
    });
  }
});

app.get("/otp/:mobileNo/ttl", async (req, res) => {
  const ttl = await redis.ttl(otpKey(req.params.mobileNo));
  return res.status(200).json({ ttl });
});

app.listen(3000, (req, res) => {
  console.log("Server is running on port 3000");
});
