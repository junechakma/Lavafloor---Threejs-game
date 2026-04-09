// index.js — WebSocket server entry point

import { WebSocketServer } from 'ws';
import { RoomManager } from './RoomManager.js';

const PORT = process.env.PORT || 3001;

const wss = new WebSocketServer({ port: PORT }, () => {
  console.log(`[server] listening on ws://localhost:${PORT}`);
});

const rooms = new RoomManager();

wss.on('connection', (ws) => {
  console.log('[server] client connected');
  rooms.handleConnection(ws);

  ws.on('close', () => {
    console.log('[server] client disconnected');
    rooms.handleDisconnect(ws);
  });

  ws.on('error', (err) => {
    console.error('[server] ws error:', err.message);
  });
});
