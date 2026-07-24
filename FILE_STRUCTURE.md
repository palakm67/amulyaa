# Bunny's Birthday Experience — File Structure & Management Guide

## Full File Tree

```
bunny-birthday/
├── index.html
├── package.json
├── vite.config.js
├── CUSTOMIZING.md                 ← plain-language guide, read this first
├── CHATGPT_HANDOFF.md             ← prompt + spec for finishing the build elsewhere
│
├── src/
│   ├── main.jsx                   ← app entry point
│   ├── App.jsx                    ← top-level scene composition
│   ├── index.css                  ← global styles, fonts, resets
│   │
│   ├── store/
│   │   └── useExperienceStore.js  ← zustand global state (door open? song playing? cake clicked? slice collected?)
│   │
│   ├── config/                    ← ⭐ YOU EDIT THESE, NEVER THE .jsx FILES
│   │   ├── room.json              ← wall/floor colors+textures, rug, ceiling decor, lighting tone
│   │   ├── assets.json            ← central registry of texture/model file paths
│   │   ├── friends.json           ← array of {id, name, photo, message, driveUrl}
│   │   ├── audio.json             ← {songs:[...], sfx:{...}} paths + labels
│   │   └── polaroids.json         ← gallery photo list + captions + optional "featured" flag
│   │
│   ├── components/
│   │   ├── CameraRig.jsx          ← door-to-room camera glide, idle drift
│   │   ├── Door.jsx                ← entrance door mesh + open animation + click handler
│   │   ├── Room.jsx                ← assembles all walls/floor/ceiling into one scene
│   │   ├── Floor.jsx               ← wood floor + circular rug
│   │   ├── Ceiling.jsx             ← balloons, streamers, hanging stars
│   │   ├── GalleryWall.jsx         ← polaroid strings + fairy lights (reads polaroids.json)
│   │   ├── WindowWall.jsx          ← window, city view, drawer table, books, lamp, radio, cat
│   │   ├── FrontWall.jsx           ← Happy Birthday banner + party decor
│   │   ├── Radio.jsx               ← song shuffle + crossfade UI/logic (reads audio.json)
│   │   ├── Cat.jsx                 ← sleeping cat + pet interaction
│   │   ├── Table.jsx               ← center table + gifts
│   │   ├── Cake.jsx                ← cake mesh, candle-out animation, click handler
│   │   ├── Confetti.jsx            ← particle burst + gentle drift
│   │   ├── Friend.jsx              ← single stick-figure friend (photo head, hover, click→Drive)
│   │   ├── FriendGroup.jsx         ← arranges N friends in an arc (reads friends.json)
│   │   └── KeepsakeTray.jsx        ← small persistent "Collected with love ❤️" UI icon
│   │
│   ├── audio/
│   │   └── AudioManager.jsx       ← Howler-based playback, crossfade, ambience layering
│   │
│   └── assets/                    ← ⭐ YOU DROP FILES HERE
│       ├── textures/              ← wall/floor/rug textures (.jpg/.png/.webp)
│       ├── models/                ← optional .glb files if you ever swap in real models
│       ├── photos/
│       │   ├── polaroids/         ← gallery images — filenames referenced in polaroids.json
│       │   └── friends/           ← friend headshots — filenames referenced in friends.json
│       └── audio/
│           ├── music/             ← radio songs (mp3)
│           └── sfx/                ← door creak, purr, confetti pop, honk, etc.
│
└── public/                        ← (Vite auto-serves; alternative drop zone for large media)
```

## How to Manage This Going Forward

**Golden rule: you should almost never need to open a `.jsx` file.**

| I want to... | Edit this file only |
|---|---|
| Add/remove a friend | `src/config/friends.json` + drop their photo in `assets/photos/friends/` |
| Change a friend's Drive link or message | `src/config/friends.json` |
| Add/replace gallery photos | `src/config/polaroids.json` + `assets/photos/polaroids/` |
| Change radio songs | `src/config/audio.json` + `assets/audio/music/` |
| Swap wall color/texture, rug, ceiling decor | `src/config/room.json` |
| Change any sound effect | `src/config/audio.json` + `assets/audio/sfx/` |
| Point to a new texture/model file | `src/config/assets.json` |

**Image guidance:** keep polaroid/friend photos under ~800px on the long edge and compress (JPG/WebP) — keeps load time snappy since this is a one-time surprise visit, not an app people revisit.

**Order of operations if you're building this in pieces (e.g. across multiple AI sessions):**
1. Get the door + camera glide + empty room shell working and feeling right (this defines all pacing/mood downstream).
2. Add static room dressing wall by wall.
3. Layer in ambient life (twinkle, sway, bob).
4. Wire up interactions (cat, radio, friends).
5. Build the cake sequence last — it's the emotional peak and depends on everything else existing (friends to cheer, confetti system, keepsake tray).

This is exactly the phase order used in the plan and in the handoff prompt below, so you can pick up mid-phase without re-explaining context each time.
