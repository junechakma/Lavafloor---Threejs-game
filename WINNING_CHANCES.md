# Lavafloor — Vibe Jam Winning Chances

## Current Standing: Solid Mid-Tier Entry

The core concept is strong. Rising lava + crumbling floor + real-time multiplayer is immediately readable and fun.
Multiplayer alone is a meaningful differentiator — many jam entries are single-player.

---

## Compared to the Winners

| Factor | Great Taxi Assignment (1st) | Vector Tango (3rd) | Lavafloor (now) |
|---|---|---|---|
| Multiplayer | No | Yes | Yes |
| Instant fun | Yes | Yes | Yes |
| Visual polish | High | High | Medium |
| Audio | Yes | Yes | None yet |
| Unique hook | Strong | Strong | Medium |
| Onboarding | Clear | Clear | Weak |

---

## Honest Gaps That Would Hurt You

### No sound at all
The single biggest gap. All top entries had audio. A silent game feels unfinished to judges
regardless of gameplay quality. `AudioManager` is already wired — it just needs `.ogg` files.

### No onboarding
Players drop into a lobby with zero explanation of controls or objective.
The winners were self-explanatory within 5 seconds of loading.

### Single map, single tile type
The winning entries had variety and depth. Lavafloor has one arena with uniform tiles.
The `rock` tile type exists in the server protocol but isn't used in any meaningful gameplay way yet.

### Camera limits readability
The fixed isometric angle means players on the far side of the grid are partially obscured.
Winning entries had camera systems that actively served the gameplay.

### No meta / session feel
Join → play one round → win or die → nothing. No round counter, no score history,
nothing that makes a player want to stay for "one more game."

---

## What Would Meaningfully Improve Your Chances

In order of impact:

### 1. Add Sound (Day 1)
Drop free `.ogg` files from freesound.org into `/sounds/`. The wiring is already done.
- `jump.ogg`
- `crack.ogg`
- `tile_fall.ogg`
- `death.ogg`
- `win.ogg`

### 2. Add a Controls Overlay on Start Screen (Day 1)
One sentence on the start screen closes the onboarding gap entirely:
> "Last player standing on the floor wins. WASD to move, Space to jump."

### 3. Show Round Number + Win Streak on Win Screen (Day 1)
Track rounds client-side. Show "Round 3 — You've won 1" on the `WinScreen` overlay.
Makes players feel progression and stay longer.

### 4. Vary the Tile Layout Per Round (Day 2)
Even random holes, missing corners, or cross/ring shaped grids would make each round
feel distinct. The server already calls `floor.build(data.tiles)` on each round start —
just vary what tiles come from the server.

### 5. Add One Unique Mechanic (Day 2–3)
This is the most important for prize consideration. The winners all had something judges
hadn't seen before. Ideas that fit Lavafloor naturally:

| Mechanic | How |
|---|---|
| Spring tile | On contact, multiply `vy` upward — instant bounce |
| Ice tile | Reduce horizontal damping, players slide |
| Lava geyser | Random tile shoots lava upward, creates a danger zone |
| Safe zone ring | A ring of unbreakable tiles that shrinks each round |
| Speed shard | Collectible on the floor that boosts `SPEED` for 5s |

---

## Bottom Line

| With current state | With 2–3 days of work |
|---|---|
| Mid-tier, functional, forgettable | Competitive, memorable, prize-viable |

The architecture is already clean enough that none of these are hard to add.
Audio + onboarding + one unique mechanic is the minimum bar to be taken seriously by judges.
