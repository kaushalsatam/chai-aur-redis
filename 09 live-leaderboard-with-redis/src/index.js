import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

function postViewKey(id) {
  return `post:${id}:view`;
}

function userScoreKey(id) {
  return `post:${id}:score`;
}

app.post("/post/:id/view", async (req, res) => {
  const incrementView = await redis.incr(
    postViewKey(req.params.id),
    (err, result) => {
      if (err)
        return res.json({ message: `Something went wrong: ${err.message}` });
      return res.json({
        message: `Incremented views of post #${req.params.id}, current views are ${result}`,
      });
    },
  );
});

app.post("/leaderboard/score", async (req, res) => {
  const addPointsToUser = await redis.zincrby(
    "leaderboard",
    req.body.score,
    userScoreKey(req.body.id),
    (err, result) => {
      if (err)
        return res.json({ message: `Something went wrong: ${err.message}` });
      return res.json({
        message: `Updated score of a user by ${req.body.score}. User ${req.body.id}'s current score is ${result}`,
      });
    },
  );
});

app.get("/leaderboard", async (req, res) => {
  await redis.zrevrange("leaderboard", 1, 10, "WITHSCORES", (err, result) => {
    if (err)
      return res.json({ message: `Something went wrong: ${err.message}` });
    return res.json(result);
  });
});

app.get("/leaderboard/:userId/rank", async (req, res) => {
  await redis.zrevrank(
    "leaderboard",
    userScoreKey(req.params.userId),
    (err, result) => {
      if (err)
        return res.json({ message: `Something went wrong: ${err.message}` });
      if (result != null)
        return res.json({
          message: `Current rank of user ${req.params.userId} is ${result}`,
        });
      return res.json({ message: "User not found!" });
    },
  );
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
