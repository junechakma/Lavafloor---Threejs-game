# Hot Floor — Full Game Design Document
### Vibe Jam 2026 Entry

---

## 1. Overview

**Genre:** Multiplayer Battle Royale (Party Game)
**Engine:** ThreeJS (WebGL)
**Target Players:** 2–10 per room
**Round Length:** ~90 seconds
**Platform:** Web browser, no login, free-to-play
**Tagline:** *The floor is lava. Literally.*

---

## 2. Concept

A 3D isometric multiplayer game where players compete on a collapsing platform above rising lava. Tiles crack and fall one by one. Push rivals off the edge. Be the last one standing.

Zero asset downloads. Zero loading screens. Instant play.

---

## 3. Visual Identity

### Color Palette

| Role | Name | Hex | Usage |
|------|------|-----|-------|
| Primary danger | Lava Orange | `#E8593C` | Lava surface, danger UI |
| Lava glow | Fire Yellow | `#F2A623` | Lava light, flame particles |
| Hot tile | Cracking Orange | `#D46B2A` | Tiles at 70–90% crack |
| Warn tile | Warm Yellow | `#F5C842` | Tiles at 40–70% crack |
| Safe tile | Stone White | `#E8E4DC` | Fresh tiles |
| Rock tile | Granite Gray | `#9C9890` | Indestructible safe tiles |
| Lava core | Deep Red | `#A32D2D` | Lava depth, dark areas |
| Sky | Dark Void | `#1A1614` | Background / sky |
| UI base | Off White | `#F5F3EF` | HUD backgrounds |
| UI text | Dark Ash | `#2C2A28` | All text elements |

### Tile Color Progression (crack state)

```
100% health  →  #E8E4DC  (stone white)
70%          →  #F5C842  (warm yellow)
40%          →  #D46B2A  (cracking orange)
10%          →  #E8593C  (lava orange flicker)
0%           →  tile falls, lava visible below
```

### Player Colors (selectable)

```
Red      #E24B4A
Blue     #378ADD
Green    #639922
Purple   #7F77DD
Pink     #D4537E
Teal     #1D9E75
Orange   #EF9F27
White    #E8E4DC
```

### Lighting Setup (ThreeJS)

```
AmbientLight:      #3D2820  intensity 0.4   (warm dark base)
DirectionalLight:  #FFF5E0  intensity 0.8   (sun, top-right)
PointLight:        #FF6B35  intensity 2.0   (lava, rises with it)
HemisphereLight:   #1A1614 / #E8593C        (sky / ground)
```

---

## 4. Architecture

### High-Level Overview

```
Browser (ThreeJS Client)
        ↕  WebSocket
Node.js Game Server  ←→  Room Manager
        ↕
  In-memory state (no DB needed)
```

### Repository Structure

```
hot-floor/
├── client/                    # Static frontend (Vercel)
│   ├── index.html
│   ├── main.js                # Entry point
│   ├── src/
│   │   ├── game/
│   │   │   ├── Scene.js       # ThreeJS scene setup
│   │   │   ├── Floor.js       # Tile grid, crack system
│   │   │   ├── Lava.js        # Lava plane, shader, rise
│   │   │   ├── Player.js      # Local player controller
│   │   │   ├── RemotePlayer.js # Interpolated remote players
│   │   │   ├── Camera.js      # Isometric camera
│   │   │   └── Particles.js   # Death burst, sparks
│   │   ├── net/
│   │   │   ├── SocketClient.js # WebSocket wrapper
│   │   │   └── Protocol.js    # Message type constants
│   │   ├── ui/
│   │   │   ├── HUD.js         # Player count, timer
│   │   │   ├── StartScreen.js # Name + color picker
│   │   │   └── WinScreen.js   # Win/lose overlay
│   │   └── utils/
│   │       ├── Interpolation.js
│   │       └── AudioManager.js
│   └── public/
│       └── sounds/            # Small .ogg files only
│
├── server/                    # Node.js backend (Railway)
│   ├── index.js               # Entry, ws server
│   ├── RoomManager.js         # Create/join/destroy rooms
│   ├── GameRoom.js            # Game loop, tile logic
│   ├── Player.js              # Server-side player state
│   └── Protocol.js            # Shared with client (symlinked or copied)
│
├── package.json               # Root or separate per folder
└── README.md
```

### Why Separate Folders

- `client/` deploys to **Vercel** — pure static, no Node runtime needed
- `server/` deploys to **Railway** — Node.js process, persistent WebSocket connections
- They share only the `Protocol.js` message constants (copy or symlink)

---

## 5. Tech Stack

### Frontend

| Tech | Version | Role |
|------|---------|------|
| ThreeJS | r160+ | 3D rendering |
| Vite | latest | Dev server + bundler |
| Vanilla JS | ES2022 | No framework overhead |
| WebSockets (native) | — | Server communication |

No React. No Vue. Vanilla JS keeps bundle under 200KB (ThreeJS only).

### Backend

| Tech | Version | Role |
|------|---------|------|
| Node.js | 20 LTS | Runtime |
| ws | ^8.x | WebSocket server |
| uuid | ^9.x | Room/player IDs |

No database. No auth. No ORM. State lives entirely in memory — rooms reset when the process restarts, which is fine.

### Hosting

| Service | What it hosts | Cost |
|---------|--------------|------|
| Vercel | `client/` static site | Free |
| Railway | `server/` Node.js process | Free ($5/mo credit) |

### Dev Tools

```
npm create vite@latest client -- --template vanilla
cd server && npm init -y && npm install ws uuid
```

---

## 6. Game Mechanics

### Floor

- 12 × 12 tile grid, each tile is a 1m × 0.1m box
- On game start, each tile gets a random crack timer: **4–10 seconds**
- Timer counts down. At 0, tile falls (translate Y down over 0.5s, then remove)
- 4 "rock" tiles per map are indestructible (random positions, not adjacent)

### Tile Crack Visual States

```javascript
// In Floor.js
updateTileColor(tile, healthPercent) {
  if (healthPercent > 0.7)      tile.material.color.set('#E8E4DC')
  else if (healthPercent > 0.4) tile.material.color.set('#F5C842')
  else if (healthPercent > 0.1) tile.material.color.set('#D46B2A')
  else                          tile.material.color.set('#E8593C')
}
```

### Lava

- Starts at Y = -8 (invisible below floor at Y = 0)
- Rises at **0.3 units/second** for first 60 seconds
- After 60s: rises at **0.8 units/second** (panic phase)
- PointLight attached to lava plane, moves with it
- Touch lava → death event emitted to server

### Players

- Capsule geometry (radius 0.3, height 0.8)
- Movement: velocity-based, max speed 5 units/s
- Jump height: 1.5 units (enough to jump between adjacent tiles)
- Knockback on player collision: 2 units/s away from contact point
- Fall off edge → death (Y < lava Y - 1)

### Win Condition

Last surviving player gets `WIN` event. All others get `LOSE`. Auto-queue for next round after 4 seconds.

---

## 7. Network Protocol

### Message Types (Protocol.js)

```javascript
// Client → Server
const C = {
  JOIN:        'c_join',        // { name, color }
  INPUT:       'c_input',       // { x, z, jump, seq }
  PING:        'c_ping',        // { t }
}

// Server → Client
const S = {
  JOINED:      's_joined',      // { playerId, roomId, tiles }
  ROOM_STATE:  's_room_state',  // { players: [{id, x, y, z, color, name}] }
  TILE_CRACK:  's_tile_crack',  // { tileId, health }
  TILE_FALL:   's_tile_fall',   // { tileId }
  PLAYER_DIED: 's_player_died', // { playerId }
  GAME_WIN:    's_game_win',    // { winnerId, winnerName }
  LAVA_HEIGHT: 's_lava_height', // { y }  (sent every 2s)
  PONG:        's_pong',        // { t }
}
```

### Tick Rate

- Server game loop: **20 ticks/second** (50ms intervals)
- Client sends input every frame (requestAnimationFrame)
- Server broadcasts `ROOM_STATE` every tick
- Client interpolates remote players between received positions

### Interpolation (RemotePlayer.js)

```javascript
// Keep last 3 positions with timestamps
// Render at (now - 100ms) — buffer to smooth jitter
lerp(posA, posB, alpha) {
  return posA + (posB - posA) * alpha
}
```

---

## 8. Server Logic (GameRoom.js)

### Room Lifecycle

```
WAITING  →  (3+ players join OR 15s timeout)  →  COUNTDOWN (3s)
COUNTDOWN  →  PLAYING
PLAYING    →  (1 player remains)  →  FINISHED (4s)
FINISHED   →  WAITING (reset tiles, respawn positions)
```

### Game Loop (server-side)

```javascript
// Every 50ms:
tick() {
  this.updateTiles()      // decrement crack timers, emit TILE_CRACK/FALL
  this.updateLava()       // increment lava height
  this.checkDeaths()      // test player Y vs lava Y
  this.broadcastState()   // send all player positions
}
```

### Authoritative State

The server owns:
- Tile health values
- Lava height
- Player death state
- Win condition

The client owns:
- Local player input prediction
- Visual interpolation
- Particle effects

---

## 9. Build & Deploy

### Local Dev

```bash
# Terminal 1 — server
cd server
npm install
node index.js           # runs on :3001

# Terminal 2 — client
cd client
npm install
npm run dev             # Vite on :5173
# Set VITE_SERVER_URL=ws://localhost:3001 in .env.local
```

### Environment Variables

```bash
# client/.env.production
VITE_SERVER_URL=wss://your-app.railway.app

# client/.env.local
VITE_SERVER_URL=ws://localhost:3001
```

### Vercel Deploy (client)

```bash
cd client
npm run build           # outputs dist/
# Push to GitHub → Vercel auto-deploys from dist/
# Set VITE_SERVER_URL env var in Vercel dashboard
```

### Railway Deploy (server)

```
1. Push server/ to GitHub
2. New project on railway.app → Deploy from GitHub
3. Set PORT env var if needed (Railway injects $PORT automatically)
4. Done — WebSocket URL is shown in Railway dashboard
```

### railway.json (optional)

```json
{
  "build": { "builder": "NIXPACKS" },
  "deploy": { "startCommand": "node index.js", "restartPolicyType": "ON_FAILURE" }
}
```

---

## 10. Vibe Jam Compliance Checklist

| Requirement | Status | Note |
|-------------|--------|------|
| 90% AI-written code | ✅ | Use Claude/Cursor/Bolt for all code |
| Created after April 1, 2026 | ✅ | New project |
| Accessible without login | ✅ | Just open URL and play |
| Free to play | ✅ | No paywalls |
| No loading screens | ✅ | ThreeJS scene builds in <1s |
| Own domain/subdomain | ✅ | Vercel gives free subdomain |
| Widget script in HTML | ✅ | Add to index.html |
| Portal support (optional) | ⬜ | Add for webring bonus |

### Widget Script (index.html)

```html
<script async src="https://jam.pieter.com/2026/widget.js"></script>
```

### Portal Implementation (optional but recommended)

```javascript
// Exit portal — place a glowing ring at edge of map
// On player collision with portal zone:
const params = new URLSearchParams({
  username: localPlayer.name,
  color: localPlayer.color.replace('#', ''),
  ref: window.location.hostname
})
window.location.href = `https://jam.pieter.com/portal/2026?${params}`

// Entry portal — check on load:
const urlParams = new URLSearchParams(window.location.search)
if (urlParams.get('portal') === 'true') {
  skipStartScreen()   // go straight in
  spawnFromPortal()   // spawn animation
}
```

---

## 11. Suggested Build Order

1. **Static scene** — ThreeJS setup, isometric camera, tile grid rendering
2. **Tile crack system** — timers, color transitions, fall animation (single player, local only)
3. **Player movement** — WASD + jump, collision with tiles, fall detection
4. **Lava** — rising plane, point light, death on contact
5. **WebSocket server** — Node.js room logic, tile authority, broadcast loop
6. **Multiplayer sync** — join room, send input, render remote players with interpolation
7. **Win/lose flow** — death events, win screen, auto-requeue
8. **Juice** — particle bursts, sound effects, lava shader animation, screen shake
9. **Jam requirements** — widget script, start screen, portal (optional)

Each step is independently testable. Build step 1–4 entirely offline, then introduce the server at step 5.

---

## 12. Estimated Complexity

| Component | Lines of Code | AI Difficulty |
|-----------|--------------|---------------|
| ThreeJS scene + camera | ~80 | Easy |
| Tile grid + crack system | ~120 | Easy |
| Lava rise + shader | ~60 | Easy |
| Player movement + physics | ~150 | Medium |
| WebSocket server (Node.js) | ~200 | Easy |
| Remote player interpolation | ~80 | Medium |
| UI (HUD, start, win screen) | ~100 | Easy |
| Particles + audio | ~80 | Easy |
| **Total** | **~870** | **Buildable in 2–3 days** |

---

*Document version 1.0 — Hot Floor, Vibe Jam 2026*
