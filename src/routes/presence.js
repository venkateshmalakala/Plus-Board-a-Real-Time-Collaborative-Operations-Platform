const express = require('express');
const { client } = require('../redisClient');

const ONLINE_KEY = 'online_users';

const router = express.Router();

router.post('/:userId/online', async (req, res) => {
  const { userId } = req.params;
  await client.sAdd(ONLINE_KEY, userId);
  res.json({ ok: true });
});

router.post('/:userId/offline', async (req, res) => {
  const { userId } = req.params;
  await client.sRem(ONLINE_KEY, userId);
  res.json({ ok: true });
});

router.get('/', async (req, res) => {
  const members = await client.sMembers(ONLINE_KEY);
  res.json(members);
});

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;
  const is = await client.sIsMember(ONLINE_KEY, userId);
  res.json({ online: Boolean(is) });
});

module.exports = router;
