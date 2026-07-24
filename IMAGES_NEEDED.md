# Images You Need to Upload

This is the complete list — I checked the actual code, not just the config files, so this is exactly what's loaded and nothing more. Everything else in the room (walls, floor, rug, cake, furniture) is built from code/colors, not image files, so you don't need textures for those.

Drop each file into the exact folder below, with the exact filename. If you use a different filename, just update the matching line in the config file listed — you never need to touch any `.jsx` file.

## 1. Gallery wall photos (6 needed)

**Folder:** `src/assets/photos/polaroids/`
**Config to edit if you rename files:** `src/config/polaroids.json`

| Upload as this filename | Shows as |
|---|---|
| `placeholder-1.jpg` | Featured photo — renders slightly bigger/crooked, like a favorite pinned photo |
| `placeholder-2.jpg` | Regular polaroid |
| `placeholder-3.jpg` | Regular polaroid |
| `placeholder-4.jpg` | Regular polaroid |
| `placeholder-5.jpg` | Regular polaroid |
| `placeholder-6.jpg` | Regular polaroid |

Want more or fewer than 6? Add or remove an entry in `polaroids.json` (copy the format of an existing one) and upload/remove the matching file — the wall doesn't need exactly 6.

Optional: each entry in `polaroids.json` also has a `"caption"` field you can fill in with a short handwritten-style caption under that photo.

## 2. Friend photos (currently 2 — one per friend in `friends.json`)

**Folder:** `src/assets/photos/friends/`
**Config to edit:** `src/config/friends.json`

| Upload as this filename | For friend |
|---|---|
| `placeholder-1.jpg` | Friend #1 (currently named "Bhosadpappu" in the config — change the name there) |
| `placeholder-2.jpg` | Friend #2 (currently named "bread" in the config — change the name there) |

**Adding more friends:** in `friends.json`, copy an existing friend block, give it a new `"id"`, set `"photo"` to a new filename (just the filename, e.g. `"placeholder-3.jpg"` — not the full path), and upload that file to the same folder. The room automatically re-arranges to fit however many friends you have — no code changes needed.

These photos appear as circular heads on stick-figure bodies, so a clear, front-facing, reasonably tight headshot works best — a square-ish crop avoids stretching.

## 3. Window view (1 image)

**Folder:** `src/assets/textures/`
**Filename:** `cityscape.jpg`

A placeholder is already included, so the site works without touching this — but swap this file for a real night-cityscape photo (or a photo meaningful to Bunny — her actual city skyline, a photo from a trip, etc.) for a much more personal touch. Landscape orientation, ideally 1600px+ wide.

## Image size guidance (all categories)

Keep everything under ~800px on the long edge and export as JPG (or WebP) at medium-high quality. This is a one-time surprise visit on possibly a phone connection — fast load matters more than maximum resolution, and at the sizes these render on-screen you won't see the difference anyway.

## Everything else — no image needed

Walls, floor, rug, ceiling decorations, cake, gifts, radio, cat, furniture, banner — all built from shapes and colors in code, editable via `src/config/room.json` (colors) with zero image files involved.
