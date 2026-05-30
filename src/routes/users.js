const express = require('express');
const { client } = require('../redisClient');

const router = express.Router();

// Create or update profile
router.post('/:id/profile', async (req, res) => {
  const { id } = req.params;
  const data = req.body || {};
  const key = `user:${id}`;
  const flat = [];
  for (const k of Object.keys(data)) {
    flat.push(k, String(data[k]));
  }
  if (flat.length) await client.hSet(key, flat);
  res.json({ ok: true });
});

// Get profile fields
router.get('/:id/profile', async (req, res) => {
  const { id } = req.params;
  const key = `user:${id}`;
  const profile = await client.hGetAll(key);
  if (!profile || Object.keys(profile).length === 0) return res.status(404).json({ error: 'not_found' });
  res.json(profile);
});

// Attendance: set bit for day in month
router.post('/:id/attendance/:yyyy_mm/:day', async (req, res) => {
  const { id, yyyy_mm, day } = req.params;
  const key = `attendance:${id}:${yyyy_mm}`;
  const offset = parseInt(day, 10) - 1;
  await client.setBit(key, offset, 1);
  res.json({ ok: true });
});

router.get('/:id/attendance/:yyyy_mm/:day', async (req, res) => {
  const { id, yyyy_mm, day } = req.params;
  const key = `attendance:${id}:${yyyy_mm}`;
  const offset = parseInt(day, 10) - 1;
  const bit = await client.getBit(key, offset);
  res.json({ active: bit === 1 });
});

router.get('/:id/attendance/:yyyy_mm', async (req, res) => {
  const { id, yyyy_mm } = req.params;
  const key = `attendance:${id}:${yyyy_mm}`;
  const count = await client.bitCount(key);
  res.json({ active_days: count });
});

module.exports = router;
