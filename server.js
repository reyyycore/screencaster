const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
// Sirf is key wala hi screen broadcast kar sakta hai
const KEY = process.env.BROADCAST_KEY || crypto.randomBytes(6).toString('hex');

const PAGES = { '/': 'share.html', '/view': 'view.html' };

const server = http.createServer((req, res) => {
  const file = PAGES[new URL(req.url, 'http://x').pathname];
  if (!file) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(path.join(__dirname, file)).pipe(res);
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 256 * 1024 });
const rooms = new Map(); // room -> { host, viewers: Map }

const send = (ws, msg) => ws && ws.readyState === 1 && ws.send(JSON.stringify(msg));

wss.on('connection', (ws) => {
  ws.alive = true;
  ws.on('pong', () => (ws.alive = true));
  ws.on('error', () => {});

  ws.on('message', (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;

    if (m.type === 'join' && !ws.role) {
      if (typeof m.room !== 'string' || !/^[a-z0-9]{6,32}$/.test(m.room)) return ws.close();
      if (m.role === 'host' && m.key !== KEY) {
        send(ws, { type: 'error', text: 'Galat broadcast key' });
        return ws.close();
      }
      const room = rooms.get(m.room) || { host: null, viewers: new Map() };
      rooms.set(m.room, room);
      ws.room = m.room;

      if (m.role === 'host') {
        if (room.host) {
          send(ws, { type: 'error', text: 'Is room me pehle se koi share kar raha hai' });
          return ws.close();
        }
        ws.role = 'host';
        room.host = ws;
        send(ws, { type: 'joined' });
        for (const id of room.viewers.keys()) send(ws, { type: 'viewer-join', id });
      } else {
        ws.role = 'viewer';
        ws.id = crypto.randomUUID();
        room.viewers.set(ws.id, ws);
        send(room.host, { type: 'viewer-join', id: ws.id });
      }
      return;
    }

    if (m.type === 'signal') {
      const room = rooms.get(ws.room);
      if (!room) return;
      if (ws.role === 'host') send(room.viewers.get(m.to), { type: 'signal', data: m.data });
      else send(room.host, { type: 'signal', from: ws.id, data: m.data });
    }
  });

  ws.on('close', () => {
    const room = rooms.get(ws.room);
    if (!room || !ws.role) return;
    if (ws.role === 'host') {
      room.host = null;
      for (const v of room.viewers.values()) send(v, { type: 'host-left' });
    } else {
      room.viewers.delete(ws.id);
      send(room.host, { type: 'viewer-left', id: ws.id });
    }
    if (!room.host && room.viewers.size === 0) rooms.delete(ws.room);
  });
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 30000);

server.listen(PORT, () => {
  console.log(`Chalu: http://localhost:${PORT}`);
  console.log(`Broadcast key: ${KEY}`);
});
