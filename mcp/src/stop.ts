import { WebSocket } from 'ws';
import { readToken } from './token.js';

const PORT = Number(process.env.MELODUO_PORT ?? 8787);
const ws = new WebSocket(`ws://127.0.0.1:${PORT}/agent`, { headers: { 'x-meloduo-token': readToken(PORT) ?? '' } });
ws.on('open', () => (ws.send(JSON.stringify({ type: 'quit' })), console.log(`bridge on ${PORT} stopped`), setTimeout(() => process.exit(0), 100)));
ws.on('error', (e) => (/401/.test(e.message) ? (console.log(`refused: wrong token (bridge on ${PORT})`), process.exit(1)) : (console.log(`no bridge on ${PORT}`), process.exit(0))));
