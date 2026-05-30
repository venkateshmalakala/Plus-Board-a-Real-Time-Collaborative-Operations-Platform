const { client } = require('./redisClient');

async function getUserFromSession(token) {
  if (!token) return null;
  const key = `session:${token}`;
  return client.get(key);
}

function rateLimit({ limit = 60, windowSec = 60 } = {}) {
  return async (req, res, next) => {
    try {
      const token = req.headers['x-session-token'];
      const userId = await getUserFromSession(token) || 'anon';
      const window = Math.floor(Date.now() / (windowSec * 1000));
      const key = `rate_limit:${userId}:${window}`;
      const count = await client.incr(key);
      if (count === 1) await client.expire(key, windowSec);
      if (count > limit) return res.status(429).json({ error: 'rate_limited' });
      next();
    } catch (err) {
      next(err);
    }
  };
}

async function addToFeed(userId, item) {
  const key = `feed:${userId}`;
  const json = typeof item === 'string' ? item : JSON.stringify(item);
  await client.lPush(key, json);
  await client.lTrim(key, 0, 99);
}

async function acquireLock(name, ttlSec = 30) {
  const key = `lock:${name}`;
  const token = Math.random().toString(36).slice(2);
  const ok = await client.set(key, token, { NX: true, EX: ttlSec });
  if (ok) return token;
  return null;
}

async function releaseLock(name, token) {
  const key = `lock:${name}`;
  const script = `if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end`;
  return client.eval(script, { keys: [key], arguments: [token] });
}

module.exports = { getUserFromSession, rateLimit, addToFeed, acquireLock, releaseLock };
