const express = require('express');
const { client } = require('../redisClient');

const router = express.Router();

// Trending channels top N
router.get('/trending', async (req, res) => {
  const top = parseInt(req.query.n || '10', 10);
  const ids = await client.zRangeWithScores('trending:channels', 0, top - 1, { REV: true });
  res.json(ids.map((r) => ({ id: r.value, score: r.score })));
});

// DAU: add user to day's HLL
router.post('/dau/:date', async (req, res) => {
  const { date } = req.params; // YYYY-MM-DD
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });
  const key = `analytics:dau:${date}`;
  await client.pFAdd(key, user_id);
  res.json({ ok: true });
});

router.get('/dau/:date', async (req, res) => {
  const { date } = req.params;
  const key = `analytics:dau:${date}`;
  const count = await client.pFCount(key);
  res.json({ date, dau: count });
});

// Geospatial: update location
router.post('/geo/:userId', async (req, res) => {
  const { userId } = req.params;
  const { lon, lat } = req.body;
  if (typeof lon !== 'number' || typeof lat !== 'number') return res.status(400).json({ error: 'lon and lat required (numbers)' });
  await client.geoAdd('geo:active_users', { longitude: lon, latitude: lat, member: userId });
  res.json({ ok: true });
});

router.get('/geo/nearby', async (req, res) => {
  const lon = parseFloat(req.query.lon);
  const lat = parseFloat(req.query.lat);
  const radius = parseFloat(req.query.radius || '5');
  if (Number.isNaN(lon) || Number.isNaN(lat)) return res.status(400).json({ error: 'lon and lat query required' });
  const members = await client.geoRadius('geo:active_users', lon, lat, radius, 'km');
  res.json(members.map((m) => m.member));
});

module.exports = router;
