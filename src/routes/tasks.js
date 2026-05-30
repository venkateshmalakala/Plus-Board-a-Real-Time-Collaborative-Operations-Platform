const express = require('express');
const { client } = require('../redisClient');
const { acquireLock, releaseLock } = require('../utils');

const router = express.Router();

// Enqueue job
router.post('/enqueue', async (req, res) => {
  const payload = JSON.stringify(req.body || {});
  await client.lPush('job_queue', payload);
  res.json({ ok: true });
});

// Run daily digest with a distributed lock
router.post('/daily_digest', async (req, res) => {
  const token = await acquireLock('daily_digest', 30);
  if (!token) return res.status(409).json({ error: 'already_running' });
  try {
    // simulate work
    await new Promise((r) => setTimeout(r, 1000));
    res.json({ ok: true });
  } finally {
    await releaseLock('daily_digest', token);
  }
});

module.exports = router;
