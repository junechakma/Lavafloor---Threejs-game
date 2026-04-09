# Lavafloor — Roadmap & Feature Ideas

## Priority Order

| # | Item | Effort |
|---|------|--------|
| 1 | Add sound files | Low |
| 2 | Mute button in HUD | Low |
| 3 | Spectator cam after death | Medium |
| 4 | Tile fall telegraphing | Medium |
| 5 | Reconnection logic | Medium |
| 6 | Remove portal preload iframe | Low |
| 7 | Screen shake on nearby tile fall | Low |
| 8 | Round counter / score | Low |

---

## Immediate / High Value

### Sound files don't exist yet
`AudioManager` is fully wired but there are no actual `.ogg` files in `/sounds/`. Every `audio.play()` call silently no-ops. Drop in the following files to unlock audio instantly:
- `jump.ogg`
- `crack.ogg`
- `tile_fall.ogg`
- `death.ogg`
- `win.ogg`

### No mute button
`AudioManager` already has `toggleMute()` — it just needs a button in `HUD.js` and a corresponding `hud-mute` element in the HTML.

### No reconnection logic (`net/SocketClient.js`)
If a player drops for a second they're stuck at "Disconnected. Refresh." Adding exponential backoff reconnect + automatic re-join would make the game feel much more robust, especially on mobile.

---

## Gameplay

### Spectator mode after death
Dead players see the death banner and then nothing. The camera should keep following the remaining alive players (nearest or last-alive), with a "watching X players remaining" HUD state.

### Tile fall telegraphing
Players currently can't anticipate tile falls — it's pure reaction time. Show a visual warning (flash, pulse, or color shift) 1–2 seconds before a tile falls so players can read the floor.

### Round counter / score
No session memory at all. Even a simple "Round 3 — you've won 1" on the win screen would add meaningful progression feel.

### Variable tile types
The `tile.rock` flag already exists server-side. Possible extensions:
- `ice` — slippery (reduce horizontal damping in `Player.js`)
- `spring` — bounce on contact (invert and multiply `vy` upward)
- `cracked` — spawns at low health, falls quickly
- `heavy` — immune to cracking, safe zone

### Start screen player count
Show how many players are currently in the lobby *before* joining, so players know if a game is actively in progress or if they'll be waiting.

---

## Polish

### Screen shake on nearby tile fall
When a tile falls within ~3 world units of the player, apply a small random camera offset that decays over ~0.3s. Very high perceived quality gain for minimal code. Hook into `S_TILE_FALL` in `main.js`.

### Player spawn animation
Players currently snap into existence at `(0, 1.5, 0)`. A drop-in from above with a squash-on-landing would make joining feel intentional and alive.

### Transition animations between screens
Start screen → game and win screen → next round have no transitions. Simple CSS fade-in/out on the overlay elements would smooth everything out.

---

## Architecture / Bugs

### Portal preload iframe is a privacy concern (`game/Portal.js:204–210`)
An invisible `<iframe>` is injected and pre-fetches the destination URL the moment the player walks near the exit portal — loading third-party content without user confirmation. Remove the iframe; the 400ms `setTimeout` before redirect is sufficient and expected by the Vibe Jam spec.

### No server-side movement validation
`C_INPUT` sends raw `x, y, z` positions that the server trusts directly. A client can teleport by spoofing coordinates. The server should validate that each position delta is within the maximum possible movement per tick (`SPEED * tickDelta`).

### `S_ROOM_STATE` broadcasts all players every tick
This is an O(n) full-state broadcast on every game tick. Fine for small lobbies, but with 10+ players it gets noisy. Delta-state (only send players whose position changed) is the standard fix.
