const express = require('express');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const { connect, client } = require('./redisClient');
const authRoutes = require('./routes/auth');
const workspaceRoutes = require('./routes/workspaces');
const userRoutes = require('./routes/users');
const presenceRoutes = require('./routes/presence');
const channelRoutes = require('./routes/channels');
const analyticsRoutes = require('./routes/analytics');
const tasksRoutes = require('./routes/tasks');

dotenv.config();

const app = express();
app.use(bodyParser.json());

app.use('/auth', authRoutes);
app.use('/workspaces', workspaceRoutes);
app.use('/users', userRoutes);
app.use('/presence', presenceRoutes);
app.use('/channels', channelRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/tasks', tasksRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;

async function start() {
  await connect();
  app.listen(PORT, () => console.log(`PulseBoard API listening on ${PORT}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
