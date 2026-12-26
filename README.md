# Timebreak — Two worlds, one way out

An original browser 3D phase-switch escape game. Alternate between Origin and Echo to reveal different routes and pulse fictional guardians; climb, jump, dash and explore four distinct levels. The final boss needs two shield relays, timed vulnerability hits, and avoidance of its telegraphed shockwave. Each replay seed alters guard placement and optional routes. Level unlocks and best scores are saved only on the device.

## Play

Unzip the project and open `index.html` in a WebGL-enabled browser. Keep all eight runtime files together. No account, installation, backend, online service, external asset or music is required. If a browser blocks local file scripts, serve this folder locally with `python3 -m http.server 8766 --bind 127.0.0.1`, then open `http://127.0.0.1:8766/`.

- Keyboard: WASD or arrow keys, Q to shift, Space to vault/dash, Escape to pause.
- Touch: left joystick, right Shift and Jump buttons. Portrait and landscape layout.
- Standard Gamepad API: left stick or D-pad movement, X to shift, A to vault/dash, Start to pause. Menu D-pad and A navigate/activate; actual physical controllers require device testing.
- First launch has a short tutorial and the first stage. How to Play is replayable; level selector unlocks as stages clear.

## Four stages

1. **Fracture Yard:** alternate bridges and two distinct timeline relays.
2. **Mirror Conduit:** flooded power station, three ordered relays, branching routes.
3. **Gravity Spire:** vertically stacked routes and high-altitude latch.
4. **Sentinel Core:** reactor, two shield relays, three timed guardian pulses and a shockwave to evade.

## Original Blender assets

`tools/blender/` contains original Blender 4.3.2 Python generators, export checks and reproducibility tests. The editable scene, GLBs and preview renders are optional generated development outputs, not tracked. The game includes compact, quantized original triangle meshes in `blender-meshes.js`, stored as source-reproducible data. Native GLB materials have embedded procedural roughness and tangent normal textures; the running game uses the packed geometry with its own procedural metallic/roughness relief shader, not the GLB texture maps.

Generate pack:
```sh
blender -b --python tools/blender/build-assets.py
blender -b --python tools/blender/verify-assets.py
python3 tools/blender/reproduce.py
python3 tools/blender/pack-meshes.py
```

All artwork and models in the game are original procedural work for Timebreak. No third-party model, texture, soundtrack or audio was imported. No public reuse license has been selected by the owner.

## Verification

```sh
node phase-model.test.js
node timebreak-world.test.js
node timebreak-core.test.js
node route-test.cjs
node blender-meshes.test.cjs
node ui-native-fixture.test.cjs
```

Optional local QA: `browser-qa.mjs` and `file-qa.mjs` accept `PLAYWRIGHT_MODULE` (installed Playwright module) and `CHROMIUM_EXECUTABLE` (local Chromium). No browser dependencies are required to play. `ui-native-fixture.test.cjs qa-output` exports actual geometry and shaders for `native-render-test.py` with a local EGL/GLES implementation, Python and Pillow. QA output is intentionally untracked. See QA.md for measured evidence and limitations.
