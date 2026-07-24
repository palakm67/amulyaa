# ChatGPT Handoff Prompt

Copy everything in the code block below into ChatGPT (GPT-4o/o1 or whatever model you have available — ask for "canvas"/file output if it's offered, since these are full files). Paste it as one message. If your ChatGPT plan lets you upload files, also upload `useExperienceStore.js`, `room.json`, `friends.json`, `audio.json`, `polaroids.json`, and `AudioManager.jsx` from this project so it can read the exact contracts instead of relying on the description below — that will reduce mistakes and back-and-forth.

Work through it **one component at a time, in the phase order given** — don't ask for everything in one giant reply, or quality drops and you'll burn through more messages fixing things than you would building incrementally.

---

```
ROLE
You are an award-winning creative web developer and Three.js/React Three Fiber
expert, continuing work on an existing project (not starting fresh).

PROJECT CONTEXT
This is a surprise 3D birthday website for "Bunny," built with React Three
Fiber (R3F) + drei, GSAP for animation, Howler for audio, Zustand for state,
and Vite. It's a single small cozy room: visitor sees only a door, clicks it,
camera glides inside, and reveals a warm handmade-feeling birthday room with
a gallery wall, a window wall, a front celebration wall, a center table with
a cake, and N friends who cheer when the cake is clicked.

Tone: warm, cozy, dreamy, magical, intimate, handcrafted, playful, soft,
whimsical, elegant. Avoid anything generic, empty, mechanical, or "tech demo"
feeling. Every interaction should feel satisfying. Small details matter.

WHAT ALREADY EXISTS (do not recreate — build to match/extend these)
- src/store/useExperienceStore.js — zustand store. Exposes (among others):
  doorOpened, cameraInsideRoom, audioUnlocked, currentSongIndex, isMuted,
  nextSong(songCount), toggleMute(), catPetCount, petCat(), cakeClicked,
  candlesLit, confettiActive, sliceRisen, sliceCollected, triggerCake(),
  raiseSlice(), collectSlice(), settleConfetti(), hoveredFriendId,
  setHoveredFriend(id).
  ALWAYS read/write state through this store — never create parallel local
  state for anything story-relevant, so everything stays in sync.
- src/audio/AudioManager.jsx — exports `playSfx(key)` which plays a sound
  effect by key from audio.json (e.g. playSfx('catPurr'), playSfx('cheer'),
  playSfx('friendHonk'), playSfx('sliceCollect'), playSfx('confettiPop')).
  Call this instead of touching Howler directly, so mixing stays centralized
  and nothing overlaps chaotically.
- src/config/room.json, friends.json, audio.json, polaroids.json,
  assets.json — all personalization data. READ from these in components,
  never hardcode a color/name/path that a real person (not a developer)
  should be able to change without touching code.
- src/components/CameraRig.jsx — owns all camera movement (door glide +
  idle drift). Don't touch camera.position from any other component.
- src/components/Door.jsx — entrance door, already complete.
- src/components/KeepsakeTray.jsx — already complete, appears automatically
  when store.sliceCollected becomes true. Don't rebuild it.
- src/App.jsx — assembles Canvas + lighting + CameraRig + Door + Room.
  It currently imports `Room` from src/components/Room.jsx, WHICH DOES NOT
  EXIST YET — that's the first thing to build.

CONFIG FILE SHAPES (read these exactly, don't invent new fields casually —
propose additions if genuinely needed, but keep the existing ones stable)

room.json:
{
  dimensions: { width, depth, height },
  lighting: { tone, keyLightColor, ambientColor, ambientIntensity,
              keyLightIntensity, enableBreathing, breathingSpeed,
              breathingStrength },
  walls: { doorWall, leftWall, rightWall, frontWall } — each { color, textureKey },
  floor: { color, textureKey, rug: { color, radius } },
  ceiling: { color, decorations: [...], balloonColors: [...] },
  frontWall: { bannerText, bannerColors },
  doorNote: { text, font }
}

friends.json: { friends: [{ id, name, photo, message, driveUrl }, ...] }
audio.json: { songs: [{label, file}], crossfadeDurationMs, sfx: {...}, volumes: {...} }
polaroids.json: { polaroids: [{ id, file, caption, featured? }, ...] }

WHAT TO BUILD, IN THIS ORDER (build one phase fully, working and polished,
before moving to the next — ask me to confirm it feels right before continuing)

PHASE A — Room shell
1. src/components/Floor.jsx — wood floor plane + circular pink rug centered
   on it, both driven by room.json's floor config.
2. src/components/Ceiling.jsx — ceiling plane + birthday decorations
   (streamers, hanging stars, balloons) per room.json.ceiling. Balloons
   should slowly bob (small sine-wave position animation via useFrame).
3. src/components/Room.jsx — assembles Floor, Ceiling, four walls (box
   geometry or planes sized from room.json.dimensions), plus placeholders
   for GalleryWall/WindowWall/FrontWall/Table (built in later phases —
   for now just render <group> stubs so Room.jsx doesn't error). Add soft
   ambient dust particles (simple instanced points drifting slowly) for
   atmosphere in the warm light.
Confirm the empty room's proportions/lighting feel cozy before phase B.

PHASE B — Static dressing
4. src/components/GalleryWall.jsx — reads polaroids.json. Renders 2 rows of
   "string" (thin cylinders or lines) with polaroid photos clipped on,
   arranged with intentional imperfection (slight random rotation per
   photo, ±3-6 degrees). The `featured` photo renders slightly larger and
   more crooked. Wrap fairy lights (small emissive spheres) along the
   strings — they'll twinkle in phase C. Include one large leafy plant
   (simple stacked cone/sphere geometry is fine) in a corner.
5. src/components/WindowWall.jsx — large window opening showing a night
   city (use assets.textures.cityscape, or a simple gradient + glowing
   window-square instancing if no texture yet), a drawer table beneath it
   with books (simple stacked boxes), a lamp (small point light + shade
   mesh), a vintage radio (see phase D), and the sleeping cat (see phase D)
   beside it.
6. src/components/FrontWall.jsx — "Happy Birthday" banner (can be an <Html>
   overlay styled with the hand font, or geometry — your call, prioritize
   it looking hand-strung not like a rendered UI label) using
   room.json.frontWall.bannerText, plus balloons/ribbons in
   room.json.frontWall.bannerColors.
7. src/components/Table.jsx — center table with wrapped gift boxes (simple
   boxes + ribbon torus/cylinder). Cake itself is phase E, but leave a
   clear mount point (empty group at table-top height) for it.
Wire all four into Room.jsx replacing the stub groups.

PHASE C — Ambient life pass
8. Add: fairy lights twinkling (randomized emissive intensity oscillation
   per light, not synchronized — should feel organic not strobing),
   curtain sway if you add curtains to the window, cat tail idle flick
   (small rotation loop even before petting), subtle balloon bob already
   present, dust motes already present. Keep all of this SUBTLE — nothing
   should distract from the room itself. This should be small useFrame
   tweaks added to existing components, not new files.

PHASE D — Interactions
9. src/components/Cat.jsx — sleeping cat (simple primitive shapes are
   fine — ellipsoid body, small ears, curled tail). onClick/onPointerDown:
   call store.petCat(), playSfx('catPurr'), trigger a small stretch/tail-
   flick animation via GSAP, and show a floating "prrrr" text (Html, fades
   up and out over ~1.2s) at the cat's position. Make it feel adorable —
   err toward a bouncy ease.
10. src/components/Radio.jsx — vintage radio mesh. onClick: call
    store.nextSong(audioConfig.songs.length) — AudioManager.jsx already
    handles the actual crossfade playback reactively when currentSongIndex
    changes, so this component ONLY needs to update the store, not touch
    Howler. Show a small Html label with the current song's `label` from
    audio.json near the radio, fading in/out on change.
11. src/components/Friend.jsx — single friend: a stick-figure body (thin
    cylinders for limbs/torso) topped with a circular plane/sprite showing
    their photo (from friends.json photo, loaded via useTexture from
    src/assets/photos/friends/). onPointerOver: store.setHoveredFriend(id),
    show name + message via Html tooltip. onPointerOut: clear it.
    onClick: playSfx('friendHonk'), then window.open(driveUrl, '_blank').
    Idle: gentle sway/bob, individually offset in phase (use each friend's
    array index to offset a sine wave so they don't move in unison).
12. src/components/FriendGroup.jsx — reads friends.json, auto-arranges N
    friends in a gentle arc behind the table (compute positions from
    array length — evenly spaced angle across a ~140-160 degree arc,
    consistent radius). Stagger their appearance (small delayed
    scale/opacity-in via GSAP, ~80-120ms apart) once store.doorOpened is
    true, so they read as "already there waiting" rather than instantly
    spawning. Render one Friend per entry.
Wire Cat + Radio into WindowWall.jsx, FriendGroup into Room.jsx behind Table.

PHASE E — Cake centerpiece (the emotional climax — give this the most polish)
13. src/components/Cake.jsx — vintage pink heart-shaped cake with a few
    candle meshes (thin cylinders + small emissive cone flames) on top,
    positioned in Table.jsx's mount point. onClick (only once,
    store.cakeClicked guards repeat triggers):
    - call store.triggerCake() (this already sets candlesLit:false,
      confettiActive:true in the store)
    - animate flame emissiveIntensity to 0 + a tiny puff/scale-out over
      ~0.4s to sell "extinguish," don't just hide them instantly
    - a subtle GSAP camera push-in nudge — since CameraRig owns the camera,
      either (a) expose a small optional "nudge" trigger via the store for
      CameraRig to react to, or (b) animate an FOV/dolly on a child camera
      target — pick whichever is simpler, but don't move the camera from
      inside Cake.jsx directly
    - trigger friends' cheer pose: e.g. store already has cakeClicked; have
      Friend.jsx react to `cakeClicked` becoming true with a little jump/
      arm-raise animation, staggered slightly per friend
    - playSfx('cheer')
    - after ~1.5s, call store.raiseSlice() — a cake-slice mesh detaches and
      floats slowly upward with gentle rotation (GSAP, ease power1.out,
      ~2s), then bob in place waiting to be collected
14. src/components/Confetti.jsx — reacts to store.confettiActive. A layered
    burst: initial dense particle burst (instanced meshes/points, quick
    outward + gravity), THEN a slower gentle drift of remaining particles
    for a few seconds after (don't just delete them all at once — thin
    them out gradually), then call store.settleConfetti() when done.
    playSfx('confettiPop') at burst start. Keep total particle count
    reasonable for performance (a few hundred instanced, not thousands).
15. Wire "collect the floating slice": clicking the risen slice mesh calls
    store.collectSlice(), playSfx('sliceCollect'), and a small satisfying
    scale-up-then-shrink-to-a-point animation (GSAP) before it disappears
    — store.sliceCollected then automatically shows KeepsakeTray.jsx, don't
    build separate UI for this.

PHASE F — Final polish pass (do this after everything above works)
- Verify touch/tap works for every hover-based interaction (cat, friends,
  radio) — add onPointerDown fallbacks where you only have onPointerOver.
- Check no two sound effects can stack/overlap badly (e.g. rapid cat pets).
- Confirm reduced-motion users still get a functional (if calmer) experience.
- One pass over lighting to make sure interior warmth matches the night
  city view outside — nothing should read as mismatched color temperature.

IMPLEMENTATION RULES
- Everything personalizable (colors, text, photos, names, links, songs)
  must come from the config JSON files, never hardcoded.
- Build with simple/stylized low-poly primitives (boxes, cylinders,
  spheres, cones) shaped in code — no external 3D model files needed or
  expected.
- Keep components declarative R3F/JSX, not imperative Three.js where
  avoidable.
- Ask me before making a design decision that isn't already specified
  above rather than silently assuming.
- Give me complete, working files, not snippets I need to merge by hand.

Start with Phase A, component 1 (Floor.jsx). Show me the file, briefly
explain any decision you made that wasn't fully specified above, then wait
for me to say "next" before continuing to component 2.
```

---

### Tips for making the handoff go smoothly
- If ChatGPT drifts from the warm/cozy tone into something generic, remind it of the exact adjective list from the top of the prompt — it's doing a lot of work.
- If it invents a config field, tell it to either use what's already there or add the field to the actual JSON file and tell you, rather than hardcoding.
- Bring the finished files back here (or to a fresh Claude session) any time you want a second pass, a bug fixed, or a genuinely tricky animation (the cake sequence and confetti layering are the two most likely to need iteration) — those are exactly the kind of polish passes worth spending remaining usage on.
