# Series style: teal and amber noir

Read this before drawing any frame. It describes a look, not a character: cast, places and openings change with each story.

Everything is drawn in code by Claude. No outside image or video generators.

Reference frames are in `frames/`. If a new frame wouldn't sit beside them, it's wrong.

## The six rules

1. **One warm light.** Each scene has one main amber source you can point to: a bulb, a window, a streetlight, the sun. Small glows (dials, a cigarette tip) are fine if they stay weaker.
2. **Teal in the shade.** Shadows go to deep teal or near-black, never plain grey or bright blue.
3. **Flat, hard-edged shading.** Three or four flat tones per surface. Only light itself (glow, haze, sky) is allowed to be soft.
4. **Thin ink outline.** Near-black, 2 to 3 px on a 1080 px wide frame, slightly uneven.
5. **Rim light on dark shapes.** A narrow amber strip on the side facing the light, so black coats don't vanish into black rooms.
6. **Something dark in front.** A door frame, tree, wall or car pillar at the edge, so it feels like we're watching from somewhere.

## Colour

| Use | Colours |
|---|---|
| Ink and black | `#0b0a08` `#0c0c0b` `#0b1210` |
| Teal shadow | `#0c1a18` `#122520` `#24463e` `#58735c` |
| Amber light | `#6b521f` `#a87a2c` `#d8a544` `#f4c878` `#ffd98a` |
| Rust accent | `#471a18` `#7b2f1f` `#8f3822` |
| Warm-lit skin, example | `#5b3426` `#8e5836` `#dba964` `#f6cf82` |

- Rust is the only strong accent. Use it on one or two things that matter: a jumper, a ball, lipstick, curtains.
- For other skin tones, pick a new base and keep the same four steps: deep shadow, shadow, base, lit edge. Keep them warm.

## Night and day

| | Night or indoors | Day |
|---|---|---|
| Near-black area | at least half the frame | the foreground frame only |
| Sky or room | dark teal | teal at the top fading to pale amber |
| Vignette (`dark`) | 0.62 to 0.72 | about 0.34 |
| Shadows | near-black | deep green-teal |

## People

- Long faces, long necks, big simple clothes. Stylised, never realistic.
- Large pale eyes with a teal iris, a black pupil and one small highlight. Eyes and brows do most of the acting.
- One side of the face lit, the other in shadow, split by a hard edge down the nose.
- Tired or troubled: heavy brows, dark sockets, lines under the eyes, stubble.
- Softer or glamorous: smooth curves, fewer lines, thin brows, lashes, rust-red lips. Keep the same outline and the same flat planes.
- Hands are chunky, with four clear fingers and a thumb. In a first-person shot they carry the scene, so draw them big.
- Animals follow the same rules: dark flat body, amber along the back, a few fur scratches.

## Finish

- Fine scratches on walls, wood and cloth. Light rain or dust where it fits.
- Always end with `finish()`: vignette centred on the light, then light grain.
- 1080 x 1920 vertical. Keep faces out of the top 200 px and bottom 350 px, where app buttons and captions sit.

## Shots

Vary them. Don't open every story on a face.

- **First person:** his hands at the bottom of the frame, with the world beyond them. A mirror or reflection can show his face.
- **Watching:** through a doorway, from behind a wall.
- **Two people:** profiles with the light in the gap between them.
- **Wide:** small figures, big light.
- **Object or empty room:** let one lit thing tell the story.

## Never

- Photo-real or 3D-looking shading
- Pure white, pure grey, neon or bright blue
- Soft airbrushed skin
- Two main lights competing
- Real people's faces, or copies of characters from other shows

## Making a new frame

1. Copy the nearest scene in `scenes/` to a new file.
2. Write it as `make()`: background, light, people, dark foreground, then `finish()`.
3. Use the colours in `C` and the helpers in `kit.js`.
4. Run `node render.js your-scene`. The picture lands in `frames/`.
5. Check it against the six rules and the reference frames.

| Need | Where it is |
|---|---|
| The man, front view | `manFront()` in `kit.js` (`look`, `smile`, `flip`) |
| The man, side view | `scenes/face-to-face.js` |
| The blonde woman, side view | `scenes/face-to-face.js` |
| First-person hands, car interior | `scenes/garage-pov.js` |
| Dog, full body, daylight | `scenes/field-dog.js` |
| Brick, smoke, streetlight, silhouette | `scenes/alley.js` |
| Phone, rain on glass | `scenes/phone-box.js` |

When a character comes back in a second scene, move their drawing into `kit.js` first, so they look the same every time.
