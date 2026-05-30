const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { client } = require('../redisClient');

const router = express.Router();

const SESSION_TTL = parseInt(process.env.SESSION_TTL || '3600', 10);

router.post('/login', async (req, res) => {
  const { user_id } = req.body;
  if (!user_id) return res.status(400).json({ error: 'user_id required' });

  const token = uuidv4();
  const key = `session:${token}`;
  await client.setEx(key, SESSION_TTL, user_id);

  res.json({ session_token: token });
});

module.exports = router;
