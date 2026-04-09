// SocketClient.js — WebSocket wrapper with ping tracking

import { MSG } from './Protocol.js';

export class SocketClient {
  constructor(url) {
    this.url = url;
    this.ws = null;
    this.handlers = {};
    this.pingStart = 0;
    this.latency = 0;
    this._pingInterval = null;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = () => {
        console.log('[ws] connected');
        this._startPing();
        resolve();
      };
      this.ws.onerror = reject;
      this.ws.onmessage = (e) => {
        let data;
        try { data = JSON.parse(e.data); } catch { return; }
        if (data.type === MSG.S_PONG) {
          this.latency = Date.now() - data.t;
          return;
        }
        const h = this.handlers[data.type];
        if (h) h(data);
      };
      this.ws.onclose = () => {
        clearInterval(this._pingInterval);
        const h = this.handlers['_close'];
        if (h) h();
      };
    });
  }

  on(type, fn) { this.handlers[type] = fn; }

  send(obj) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(obj));
    }
  }

  _startPing() {
    this._pingInterval = setInterval(() => {
      this.send({ type: MSG.C_PING, t: Date.now() });
    }, 2000);
  }
}
