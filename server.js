import express from "express";
import { tokenBucketRateLimiter } from "./rateLimiter.js";

const app = express();
app.use(express.json());

// Refill 5 tokens every 10 seconds, bucket size = 10
app.use(
  tokenBucketRateLimiter({
    tokensPerInterval: 5,
    intervalMs: 10_000,
    bucketSize: 10
  })
);

app.get("/", (req, res) => {
  res.json({ ok: true, message: "Hello World" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
