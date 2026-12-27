import { join } from 'node:path';
import { createSarvam } from '../sarvam/client.mjs';
import { createApp } from './app.mjs';
import { root, sarvamKey, settings } from './config.mjs';

const SHUTDOWN_LIMIT = 9000; // most hosts force a stop after 10 seconds

function start() {
  const { host, port, ...limits } = settings();
  const app = createApp({ sarvam: createSarvam(sarvamKey()), publicDir: join(root, 'public'), ...limits });
  app.on('error', (error) => stopWith(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Set PORT to another one.` : `Could not listen on ${host}:${port} (${error.code}).`));
  app.listen(port, host, () => console.log(`Gunjan is ready at http://${host === '127.0.0.1' || host === '0.0.0.0' ? 'localhost' : host}:${port}`));

  let stopping = false;
  const stop = () => {
    if (stopping) process.exit(1); // asked twice: stop now
    stopping = true;
    console.log('Finishing open requests, then stopping.');
    app.close(() => process.exit(0));
    setTimeout(() => { app.closeAllConnections(); process.exit(1); }, SHUTDOWN_LIMIT).unref();
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

function stopWith(message) {
  console.error(`Gunjan could not start. ${message}`);
  process.exit(1);
}

try { start(); } catch (error) { stopWith(error.message); }
