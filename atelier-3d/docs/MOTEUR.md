# Référence technique du moteur

Pour Claude : le format exact de `episode.json` et les pièges du moteur 3D déjà rencontrés. Le texte est en anglais (vocabulaire du code). Le schéma complet est dans `src/types.ts` (`Episode`, `Shot3D`, `CardShot`).

**Shot list (`episode.json`):** write `episode.json` (schema in `src/types.ts`: `Episode`, `Shot3D`, `CardShot`). Rules:
   - one shot per 2.5–5 s of narration;
   - the `vo` text, read in order across shots, IS the script;
   - silent beats use `hold`, with no `vo`.
   - Fields:
     - `set` is a key from `src/sets` (`SETS`); positions can be mark names, like `"sidewalk"` or `"desk+0.5,0,0"`;
     - `camera` takes `{shot: xclose|close|medium|full|wide|establishing|insert, target, angle, height, move, over, dist}` (`dist` sets how far behind the `over` actor's shoulder the camera sits; default 0.85 m, so ~1.7 keeps the shoulder small);
     - explicit cameras: `{pos, look, fov, to?, moveAt?: [t0, t1], ease?}` runs one move inside a cued window; `{path: [{t, pos, look, fov?, ease?}]}` gives keyframes (pan with a mover, hold for the effect, follow again). `ease: "cruise"` is a steady pan with short ramps, the right choice for tracking someone;
     - `kind: "card"` shots use `src/cards` (`CARDS`; each entry's `description` and `example` show its fields). Any `"@word"` string inside a card spec is resolved to that word's time; `compare` takes an optional `middle` row, and each row has `at`;
     - `overlays` are `label`, `title`, `stat`, `stopwatch`, `bubble`, `caption`, `flash` and `news` (a "TRENDING" lower-third: `headline`, `ticker`, `tag`). A countdown that continues across cuts uses one `stopwatch` per shot with `persist: true` (no draw-in). Its `switchAt` and any overlay's `until` take word cues (`"@two"`);
     - `fx` takes `freeze`, `particles`, `grade`, `speedLines` and `shake`;
     - `sfx` cues use the names in `tools/sfx/episode_audio.py` (LIB);
     - `music` holds mood cues per shot index: curious, wonder, tension, action, sad, none; or `{file}` for your own track.
   - **Word cues:** any effect time can be `"@word"`, `"@word#2"` or `"@word+0.2"` instead of seconds. That covers `fx.swap.t`, overlay `at`, `sfx[].t`, actor `poses[].t`, `faces[].t` and `path[].t`, prop `follow[].t` and `ignite`, `camera.moveAt` and `camera.path[].t`, and card spec values. Cues resolve against the aligned narration, so everything lands on the spoken word and survives re-voicing.
     - Whisper merges fast repeats ("Blink. Blink.") almost into one, so anchor on the first word plus an offset (`"@blink+0.75"`).
     - Prefer cues over numbers everywhere: the audit warns about a numeric swap time.
   - **Power and staging helpers:**
     - `fx.swap {t, ids:[a,b], keepPaths?}`: blink-blink, the place trade, afterimages, a flash and a sound. With `keepPaths`, the actors' paths encode the jump (momentum gags).
     - `strafe: true` keeps an actor facing `rot` while moving (rolling backwards).
     - The `glide` gait is for riding (skateboard stance). `carried` moves an actor without touching their pose (a crouched hero in a ladder basket, a seated flight).
     - A prop with `follow: "dad"` or `[{t,id}]` rides under an actor (skateboards).
     - The `spot` prop is a flat glowing floor ring; `ignite: "@fire"` grows toon flames on it. `fire` is free-standing flames, `smoke` a billowing toon column (`h`, `size`, `wind`).
     - The `apartments` set is the fire set piece (burning 4th-floor balcony at the `balcony` mark). Park a `firetruck` at `truck`; a `basket` prop with `follow: "<rider>"` and `from: <pivot mark coords>` draws the ladder up to whoever rides it, so the rider's path drives the ladder.
     - Prop `path[].t` takes word cues too (moving cars, thrown balls).
     - Shot ids must be unique: edits by id hit the first match.
     - `contact: true` on an actor or prop lets it touch others (hugs, tackles) without an overlap error.
   - **Flow vs cut (no snaps):** consecutive shots in the same set whose framings are nearly identical (subject moves <14% of the width, <20° angle change) are joined automatically into one continuous camera move, with the actors blended. Real angle changes stay cuts. `cut: "flow"` forces a flow; `cut: "cut"` on a near-identical framing is an audit error (a jump cut). Talking fades in and out, idle motion runs on a continuous clock, and runs ease in, so bodies don't pop between shots.

## Engine cheat sheet

- **Units and axes:** metres, y up. An actor with `rot: 0` faces +z. Character left = +x. The sidewalk top is y = 0.1 in the suburb, and the hero usually stands at `[0, 0.1, -4.6]`.
- **Poses** (`src/engine/rig.ts`): about 45 named poses, or inline `Pose` objects:
  - arms `[fwd, out, twist, elbow]`, legs `[fwd, out, knee]`, `spine` and `head` `[bend/nod, side/turn, twist/tilt]`, plus `hipY` and `body`;
  - **IK:** `reachR: { to: 'mouth' | 'face' | 'chin' | 'chest' | 'heart' | 'temple' | 'hip' | 'pocket' | [x, y, z] }` puts the wrist on a landmark. Root-local points ignore head tilt, so keep head nods small while reaching the face.
- **Keyframes:** `poses: [{ t, pose, blend }]` and `faces: [{ t, face, blend }]`, in the same time base you pass to `evalActor`. Locomotion uses `path: [{ t, pos, gait }]`; gaits are walk, jog, run, sprint, `dash` (athletic sprint), sneak and float. For fake-speed shots, drive `gaitPose('dash', phase)` directly.
- **Faces:** `FACES` in rig.ts (`happy`, `shocked`, `determined`, …), or `Face` objects with `eyes` (0–1.45), `pupils`, `look`, `brow` (−1 angry … 1 worried), `mouth` (−1 … 1), `open`, `width`, `tears`, `sweat`, `blush`. Blinks are automatic.
- **Props in hand:** `hold: { R: 'pill' | 'phone' | 'cup' | 'book' | 'ball' | … }` (`src/sets/props.tsx`).
- **Cameras** (`src/engine/cam.ts`):
  - `camAt(keys, T)` with eases `inOut`, `out`, `snap`, `linear`;
  - `shake(cam, T, amp, freq, seed)` combined with `impulse(T, t0, tau)` for hits;
  - `project` and `pxPerMetre` for 2D overlays.
- **Look** (`src/engine/materials.ts`): `setRim(dirView, color)` sets the crescent per shot. `Lighting` takes a `PALETTES` entry (`afternoon` is the house default; there are also golden, dusk, night, interior, interiorNight and void). Lights are π-scaled with no tone mapping.
- **Effects:** `Glow`, `Sparks`, `DustBurst` (toon puffs), `Leaves`, `Shockwave` (ground ring plus air ring), `Trail` (light ribbon), `AirStreaks`, and ghosts via `<Stickman ghostOpacity ghostColor ghostOrder={20 + 2i}>`. 2D effects are `Crackles` (always pass `center`), `SpeedLines`, `Flash` and `StatCallout`.

## Hard-won rules

These are bugs we already hit. Don't reintroduce them.
- **Lathe winding:** LatheGeometry points must run bottom → top, or the faces point inward and you see the black outline hull.
- **Hoodie split:** the hoodie hem lives on the **hips** bone and the upper body on the **spine**. One rigid piece flares like a bell when he leans.
- **Ghosts** use a depth-only pass plus an `EqualDepth` colour pass:
  - stamp `renderOrder` on the **whole subtree** (three resets the sort group at every nested Group);
  - turn outlines off through `OutlineCtx`;
  - give each ghost its own order pair.
- **Ink colour:** keep the ink near pure black (`#020203`). Purple point lights otherwise tint the head navy.
- **Blending:** additive purple disappears over a bright daytime street. Use normal blending for coloured trails and additive only for white cores and glows.
- **Fast motion:** don't rely on temporal supersampling (it strobes). Use the layered blur. In launch frames, show full-extension strides only, or he reads as walking.
- **Never generate geometry inside render** without `memo()`. It leaks GPU memory over long renders.
- **Additive volumes tint ink.** An additive mesh between the lens and a character (the void-stage beam with the camera inside it) washes the black head navy. The void beam now fades when the camera enters it; any new glow volume needs the same guard.
- **Set RNG and negative seeds:** JS `%` keeps the sign. `rng()` in `src/sets/kit.tsx` normalises it now; without that, blocks at −x got undefined colours (white trees and houses).
- **Cameras behind walls:** a push-in or a camera "in front of" a character facing a wall can start inside or behind the wall and render a few blank frames that a mid-shot still never shows. Interior sets declare `room` now, so the engine pulls the camera back in and the audit warns. Give new interior sets a `room` too.
- **Stops:** a run must brake into a stop (the stride shrinks over the last 0.3 s). Freezing the gait mid-stride leaves a foot in the air.
- **Swaps:** `ids[0]` is the swapper (it blinks). Both actors trade position and facing unless `keepPaths`. Merged keyframe tracks must be time-sorted (`track()` sorts them now), or injected blink keys override later faces.
- **Gaits replace the pose while moving.** A crouched hero riding a basket stood up under `glide`. Use `carried` for anyone being moved: riders, a seated flight.
- **Railings sit at face height.** A 1 m balcony rail crosses a crouched teen's or a child's eyes, and the crouch pose tilts the face down.
  - Film from slightly above (about 20° down), with the head lifted (`head: [-40, …]`).
  - Or film through the gap between two bars (bars every 0.214 m), under the top rail.
- **Hand props follow the wrist.** A tray or letter can end up edge-on, like a sign. Check them in a still, or swap to a clearer prop or pose.
- **Whisper splits compounds** ("dodge balls"), which once pushed 20 words out of alignment. `align` merges split words back now. A run of words in its `unmatched` list still means drift: check those cues.
- **Temporary bundles fill the disk.** Every `bundle()` copies `public/` (~450 MB) into the system temp folder (`remotion-webpack-bundle-*`). On 13 Nov 2026, 189 leftovers (85 GB) filled the disk. `tools/stills.cjs` and `tools/qa.cjs` now delete their own bundle when they finish; any new tool that calls `bundle()` must do the same. Ask the user before sweeping the shared temp folder.
- **The hero's signature colour belongs to the hero.** Keep it off cast, extras, crowds and team colours, including set palettes (`stadium.tsx`, the `kit.tsx` crowd, classroom shirts).

