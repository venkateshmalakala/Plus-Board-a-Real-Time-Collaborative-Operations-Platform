const { connect, client } = require('./redisClient');

async function run() {
  await connect();
  console.log('Worker started: listening for jobs on job_queue');

  while (true) {
    try {
      const item = await client.rPop('job_queue');
      if (!item) {
        // nothing to do, sleep briefly
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      console.log('Processing job:', item);
      // simulate work
      await new Promise((r) => setTimeout(r, 500));
      console.log('Job processed');
    } catch (err) {
      console.error('Worker error', err);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
