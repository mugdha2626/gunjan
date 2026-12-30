// Runs the same server on Vercel. Vercel serves the files in public/ itself, and sends every /api/ request here.
import { join } from 'node:path';
import { createApp } from '../src/server/app.mjs';
import { root, sarvamKey, settings } from '../src/server/config.mjs';
import { createSarvam } from '../src/sarvam/client.mjs';

const { host, port, ...limits } = settings();
// Vercel sets X-Forwarded-For itself, so its last entry is the real visitor.
const app = createApp({ sarvam: createSarvam(sarvamKey()), publicDir: join(root, 'public'), ...limits, trustProxy: 1 });

export default function handler(req, res) { app.emit('request', req, res); }
