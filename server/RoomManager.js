// RoomManager.js — create, join, and destroy game rooms

import { v4 as uuid } from 'uuid';
import { GameRoom } from './GameRoom.js';
import { MSG } from './Protocol.js';

const MAX_PLAYERS_PER_ROOM = 10;

export class RoomManager {
  constructor() {
    /** @type {Map<string, GameRoom>} */
    this.rooms = new Map();
    /** @type {Map<WebSocket, { roomId: string, playerId: string }>} */
    this.wsMap = new Map();
  }

  handleConnection(ws) {
    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw); } catch { return; }

      if (msg.type === MSG.C_JOIN) {
        this._joinRoom(ws, msg.name || 'Player', msg.character || 'dragon');
      } else {
        // Forward any other message to the player's room
        const meta = this.wsMap.get(ws);
        if (meta) {
          const room = this.rooms.get(meta.roomId);
          if (room) room.handleMessage(meta.playerId, msg);
        }
      }
    });
  }

  handleDisconnect(ws) {
    const meta = this.wsMap.get(ws);
    if (!meta) return;
    const room = this.rooms.get(meta.roomId);
    if (room) {
      room.removePlayer(meta.playerId);
      if (room.isEmpty()) {
        room.destroy();
        this.rooms.delete(meta.roomId);
        console.log(`[rooms] room ${meta.roomId} destroyed`);
      }
    }
    this.wsMap.delete(ws);
  }

  _joinRoom(ws, name, character) {
    // Find an open room or create one
    let room = null;
    for (const r of this.rooms.values()) {
      if (r.phase === 'waiting' && r.playerCount < MAX_PLAYERS_PER_ROOM) {
        room = r;
        break;
      }
    }

    if (!room) {
      const roomId = uuid();
      room = new GameRoom(roomId, () => this._onRoomEmpty(roomId));
      this.rooms.set(roomId, room);
      console.log(`[rooms] created room ${roomId}`);
    }

    const playerId = room.addPlayer(ws, name, character);
    this.wsMap.set(ws, { roomId: room.id, playerId });
  }

  _onRoomEmpty(roomId) {
    this.rooms.delete(roomId);
  }
}
