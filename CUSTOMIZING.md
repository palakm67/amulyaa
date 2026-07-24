# Customizing Bunny's Birthday Experience

You should never need to read or edit a `.jsx` file to personalize this project. Everything below is a config file (in `src/config/`) or a folder to drop files into (in `src/assets/`).

## Add or edit a friend
Open `src/config/friends.json`. Copy an existing entry, change the fields:
- `name` — shown on hover
- `photo` — filename of a photo you've placed in `src/assets/photos/friends/`
- `message` — short birthday message shown on hover
- `driveUrl` — their Google Drive folder link (must be set to "Anyone with the link can view" or Bunny will hit a permissions wall)

Friends automatically arrange themselves in an arc no matter how many you add.

## Add or edit gallery photos
Open `src/config/polaroids.json`. Add an entry with the `file` name (placed in `src/assets/photos/polaroids/`) and an optional `caption`. Set `"featured": true` on exactly one photo you want to look like an intentional favorite (slightly bigger/crooked).

## Change the music
Open `src/config/audio.json`. `songs[0]` plays first when the radio is turned on; add more entries and the radio will shuffle through them. Drop the mp3 files in `src/assets/audio/music/`.

## Change sound effects
Same file, `sfx` object. Each key (e.g. `doorOpen`, `catPurr`, `cheer`) points to a file in `src/assets/audio/sfx/`.

## Change wall colors, floor, rug, ceiling decorations
Open `src/config/room.json`. Hex colors and a few style toggles — no code involved.

## Change the banner text on the front wall
Also in `room.json`, under `frontWall.bannerText`.

## Change the note by the door
`room.json` → `doorNote.text`.

## Image size guidance
Keep photos under ~800px on the long edge and compress to JPG/WebP — this is a one-time surprise visit, so fast load matters more than max resolution.

## If something looks broken after editing a config file
Almost always a typo in the JSON (a missing comma or quote). Any JSON validator online will point to the exact line.
