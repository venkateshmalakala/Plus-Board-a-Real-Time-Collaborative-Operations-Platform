const { connect, client } = require('./redisClient');

async function run() {
  await connect();
  console.log('Stream worker started: consuming stream:events');

  let lastId = '0-0';
  while (true) {
    try {
      const entries = await client.xRange('stream:events', lastId, '+', { COUNT: 10 });
      if (entries && entries.length) {
        for (const [id, fields] of entries) {
          // fields is an array like [k,v,k,v]
          const obj = {};
          for (let i = 0; i < fields.length; i += 2) obj[fields[i]] = fields[i + 1];
          console.log('Stream event', id, obj);
          lastId = id;
        }
      } else {
        await new Promise((r) => setTimeout(r, 1000));
      }
    } catch (err) {
      console.error('Stream worker error', err);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
