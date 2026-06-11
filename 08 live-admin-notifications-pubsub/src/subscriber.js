import Redis from "ioredis";

const subscriber = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

subscriber.subscribe("notifications", (err) => {
  if (err) {
    console.log("Something went wrong", err.message);
  } else {
    console.log("Subscribed to the channel notifications successfully");
  }
});

subscriber.on("message", (channel, message) => {
  console.log(`Message ${message} received from channel ${channel}`);
});
