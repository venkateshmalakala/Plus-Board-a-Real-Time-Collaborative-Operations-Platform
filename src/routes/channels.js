const express = require('express');
const { client, connect } = require('../redisClient');
const { rateLimit, addToFeed } = require('../utils');

const router = express.Router();

// Publish a message to a channel (pub/sub) and increment trending
router.post('/:id/message', rateLimit({ limit: 200, windowSec: 60 }), async (req, res) => {
  const { id } = req.params;
  const { from, text } = req.body;
  if (!from || !text) return res.status(400).json({ error: 'from and text required' });
  const channelTopic = `channel:${id}:messages`;
  const msg = JSON.stringify({ from, text, at: Date.now(), channel: id });
  await client.publish(channelTopic, msg);
  await client.zIncrBy('trending:channels', 1, id);
  // add to producer stream as event
  await client.xAdd('stream:events', '*', { type: 'message', channel: id, payload: msg });
  res.json({ ok: true });
});

// Typing indicator publish
router.post('/:id/typing', async (req, res) => {
  const { id } = req.params;
  const { from } = req.body;
  const topic = `channel:${id}:typing`;
  await client.publish(topic, JSON.stringify({ from, at: Date.now() }));
  res.json({ ok: true });
});

module.exports = router;
