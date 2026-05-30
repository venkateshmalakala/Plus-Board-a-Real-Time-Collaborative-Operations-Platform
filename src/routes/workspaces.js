const express = require('express');
const { client } = require('../redisClient');
const { addToFeed } = require('../utils');

const router = express.Router();

// Add member
router.post('/:id/members', async (req, res) => {
  const { id } = req.params;
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });
  const key = `workspace:${id}:members`;
  await client.sAdd(key, user_id);
  res.json({ ok: true });
});

// Remove member
router.delete('/:id/members/:userId', async (req, res) => {
  const { id, userId } = req.params;
  const key = `workspace:${id}:members`;
  await client.sRem(key, userId);
  res.json({ ok: true });
});

// List members
router.get('/:id/members', async (req, res) => {
  const { id } = req.params;
  const key = `workspace:${id}:members`;
  const members = await client.sMembers(key);
  res.json(members);
});

// Accept invite: atomic add to members + add feed entry
router.post('/:id/invite/:userId/accept', async (req, res) => {
  const { id, userId } = req.params;
  const membersKey = `workspace:${id}:members`;
  const feedKey = `feed:${userId}`;

  const multi = client.multi();
  multi.sAdd(membersKey, userId);
  multi.lPush(feedKey, JSON.stringify({ type: 'workspace_join', workspace: id, at: Date.now() }));
  multi.lTrim(feedKey, 0, 99);
  await multi.exec();
  res.json({ ok: true });
});

module.exports = router;
