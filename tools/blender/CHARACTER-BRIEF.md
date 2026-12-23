# Humanoid: character design and production brief

Status: **the original character does not exist yet.** The website side is finished and waits for `frontend/public/models/humanoid.glb`. Until then the Signals section shows a stand-in body (a free MakeHuman base mesh) through the same formation animation.

## Character (original, fictional)
Adult male, late 20s, athletic like a sprinter or swimmer, not a bodybuilder. About 180 cm. Oval face, straight nose with a slightly defined bridge, balanced lips, level brows, a defined but natural jaw, short textured dark-brown hair with a soft side part and a light fade, clean-shaven, calm and confident expression. Broad-ish shoulders, moderate chest, visible abs, natural waist, lean strong legs, realistic hands and feet. Must not resemble any real person.

Reference study (for anatomy and proportion only, never copy assets or a face):
- https://blog.3d.sk/2024/12/18/meet-darren-your-ultimate-male-anatomy-reference-model/
- https://kollarandor.com/?gallery=male-body-anatomy-study
Use several references for different jobs (face, hair, physique, muscle structure, posture) and blend them.

## Required file: `frontend/public/models/humanoid.glb`
glTF 2.0 binary, one scene, relaxed A-pose, facing +Z, Y up, feet at y = 0, about 1.8 m, Draco or meshopt compression, under 12 MB, textures 2048 px (head 4096 px at most).

| Group (exact names) | Content |
| --- | --- |
| `Body` | Final skin body: face, ears, hair, eyes, hands with fingers, feet. 60k-120k triangles. PBR: base colour, normal, roughness (sheen or subsurface where available). |
| `Muscles` | One mesh per group, named with these words: Pectorals, Deltoids, Biceps, Triceps, Forearms, Abdominals, LatissimusDorsi, Trapezius, Glutes, Quadriceps, Hamstrings, Calves. Fits under the skin, same pose and scale. Neutral or blue-white material (the site replaces it). Left and right may be one mesh or two. |
| `Wire` | Optional. If absent, the site builds the scan layer from `Body`. |
| `Brain`, `Heart`, `DigestiveSystem` | Small anatomical meshes inside the body. |
| `anchor_brain`, `anchor_heart`, `anchor_digestive`, `anchor_activity` | Optional empty nodes. |

All layers share one origin, pose and scale.

## How the site uses it (already built)
`three/humanoidLayers.js` splits the file into these layers; `three/Humanoid.jsx` loads it (and falls back to the stand-in if it is missing or fails). Scroll drives three stages: `wire` (scan mesh reveals from the feet up), `muscle` (each muscle group grows in turn, core first, with fibres and a lit edge), `skin` (the Body dissolves in from the chest outward and the wire and muscles are hidden). The glow states (sleep: Brain, recovery: Heart, nutrition: DigestiveSystem, activity: the leg muscles) read the single exclusive state in `three/anatomy.js`. A file without `Body` and `Muscles` groups is shown as modelled, without the formation.

## Making the asset
1. Model or license the character (Blender, ZBrush, or a character-creator export with a commercial licence). Do not use a downloaded third-party character as if it were original.
2. Build the muscle layer (or sculpt from an anatomy base you are licensed to use).
3. Organise Blender collections `Body`, `Muscles`, `Wire` (optional) and `Internal`, then run `tools/blender/export_humanoid.py` (see its header).
4. Test in the site (`npm run dev`, scroll through Signals, then scroll back up).

## Visual reference (supplied by the client)

	ools/blender/reference/character-reference.webp is the target look: handsome adult male, dark short styled hair with volume on top, oval face with a natural jaw, broad shoulders, defined chest and arms, visible abs, lean athletic legs, relaxed A-pose, dark navy shorts, barefoot. It is a reference for a modeller or an image-to-3D tool, not an asset to place in the scene. Build an original character in this direction (do not reproduce a real person), using it for face, hair, proportions, pose and shorts.

