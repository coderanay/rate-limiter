export function tokenBucketRateLimiter(opts) {
    const {
      tokensPerInterval,
      intervalMs,
      bucketSize,
      keyGenerator = (req) => req.ip // default: per-IP
    } = opts;
  
    // Store buckets per client
    const buckets = new Map();
  
    return function (req, res, next) {
      const key = keyGenerator(req);
      const now = Date.now();
  
      // Create bucket if not exists
      if (!buckets.has(key)) {
        buckets.set(key, {
          tokens: bucketSize,
          lastRefill: now
        });
      }
  
      const bucket = buckets.get(key);
  
      // ---- Refill logic ----
      const elapsed = now - bucket.lastRefill;
      const tokensToAdd =
        Math.floor(elapsed / intervalMs) * tokensPerInterval;
  
      if (tokensToAdd > 0) {
        bucket.tokens = Math.min(
          bucketSize,
          bucket.tokens + tokensToAdd
        );
        bucket.lastRefill = now;
      }
  
      // ---- Consume token ----
      if (bucket.tokens > 0) {
        bucket.tokens -= 1;
        next();
      } else {
        res.status(429).json({
          ok: false,
          message: "Too many requests, please try later"
        });
      }
    };
  }
  