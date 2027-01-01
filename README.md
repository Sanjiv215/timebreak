# Time Heist — Two worlds, one way out

An original browser 3D phase-switch escape game. Alternate between Origin and Echo to reveal different routes and pulse fictional guardians; climb, jump, dash and explore four opening levels followed by an endless chain of generated expeditions. Boss encounters need two shield relays, timed vulnerability hits, and avoidance of a telegraphed shockwave. Each expedition seed changes route geometry, phase availability, relay placement and guarded approaches. Level unlocks and best scores are saved only on the device.

## Play

Unzip the project and open `index.html` in a WebGL-enabled browser. Keep all runtime files together. No account, installation, backend, online service, external asset or music is required. If a browser blocks local file scripts, serve this folder locally with `python3 -m http.server 8766 --bind 127.0.0.1`, then open `http://127.0.0.1:8766/`.

- Keyboard: WASD or arrow keys, Q to shift, Space to vault/dash, Escape to pause.
- Touch: left joystick, right Shift and Jump buttons. Portrait and landscape layout.
- Standard Gamepad API: left stick or D-pad movement, X to shift, A to vault/dash, Start to pause. Menu D-pad and A navigate/activate; actual physical controllers require device testing.
- First launch has a short tutorial and the first stage. How to Play is replayable; level selector unlocks as stages clear. Once Stage 5 is reached, the menu resumes your highest unlocked stage; the opening four and four recent expeditions remain selectable.

## Four opening stages

1. **Fracture Yard:** from the shared starting route, the amber Origin relay is on the left and the blue Echo relay on the right. Both elevated waypoint rings remain visible; only the solid relay in your current timeline can be collected. Switch on a stable square, follow the matching bridge and vault the barrier. The guide shows which relay remains.
2. **Mirror Conduit:** flooded power station, three ordered relays, branching routes.
3. **Gravity Spire:** vertically stacked routes and high-altitude latch.
4. **Sentinel Core:** reactor, two shield relays, three timed guardian pulses and a shockwave to evade.

## Endless expedition progression

5. **Echo Junction:** branch between two different timelines, recover relays, and take a route with bounded guardian patrols.
6. **Sundown Reservoir:** alternate flooded branches and activate three ordered relays, including possible return routes.
7. **Skyline Relay:** climb a multi-branch sky route to the Echo latch, then exit.
8. **Rift Guardian:** disable shield nodes, then face the rotating-weakness guardian.
9. **And onward:** these four expedition objectives rotate over freshly seeded layouts, rather than ending the campaign. More branches, bounded patrol pressure and a slightly tighter clock gradually raise the challenge. No runaway enemy/HP scaling or new controls. The first four stages are unchanged; expeditions remain finite-sized for responsive rendering.

The generator includes two routes at each major branch and a graph reachability check. Replay seeds vary layouts and guards; separate engine tests sample hundreds of seeds and actual physical traversals. The difficulty and geometry budgets are bounded, so high stage numbers continue without growing the scene or saved data indefinitely. The original four best-score entries and one endless-mode best score are stored locally; older saved progress is preserved.

## Original Blender assets

`tools/blender/` contains original Blender 4.3.2 Python generators, export checks and reproducibility tests. The editable scene, GLBs and preview renders are optional generated development outputs, not tracked. The game includes compact, quantized original triangle meshes in `blender-meshes.js`, stored as source-reproducible data. Native GLB materials have embedded procedural roughness and tangent normal textures; the running game uses the packed geometry with its own procedural metallic/roughness relief shader, not the GLB texture maps.

Generate pack:
```sh
blender -b --python tools/blender/build-assets.py
blender -b --python tools/blender/verify-assets.py
python3 tools/blender/reproduce.py
python3 tools/blender/pack-meshes.py
```

All artwork and models in the game are original procedural work for Timebreak. No third-party model, texture, soundtrack or audio was imported. See the copyright and permitted-use notice below.

## Verification

```sh
node phase-model.test.js
node timebreak-world.test.js
node timebreak-core.test.js
node route-test.cjs
node endless-stage.test.cjs
node blender-meshes.test.cjs
node ui-native-fixture.test.cjs
```

Optional local QA: `browser-qa.mjs`, `file-qa.mjs` and `endless-browser-qa.mjs` accept `PLAYWRIGHT_MODULE` (installed Playwright module) and `CHROMIUM_EXECUTABLE` (local Chromium). No browser dependencies are required to play. `ui-native-fixture.test.cjs qa-output` exports actual geometry and shaders for `native-render-test.py` with a local EGL/GLES implementation, Python and Pillow. QA output is intentionally untracked. See QA.md for measured evidence and limitations.

## Rift Heist (V1.4.2 local candidate)

The alternate bank-or-raid mode is available at [`heist/index.html`](heist/index.html), with its original difficulty unchanged. See [mode instructions and verification](heist/README.md). The original Time Heist entry point remains unchanged.

### V1.4.2 local candidate
Both campaign and Rift Heist have original procedural one-shot effects for actions and game events. Sound begins only after a player gesture; the SOUND ON/OFF button remembers the local preference when storage is available. No soundtrack, imported audio, network requests, or gameplay rule changes. Open index.html (campaign) or heist/index.html (Rift Heist).

### V1.4.2 — gentler time and hazard pressure
The new difficulty setting applies a 0.85 pressure rate (15% reduction in selected inputs, not a measured 15% change in overall player difficulty). Both modes have 1/0.85 times the previous countdown budget, or about 17.65% more real time. Campaign guardian movement and boss charge accumulate at 85% of their prior rate. Rift Heist gives 1/0.85 times the previous wait between hazard attacks; warning duration and damage are unchanged. The player movement/controls, geometry, objectives, scores, collision, phase logic, save keys, original visuals and sound are unchanged.

### V1.4.3 — browser availability and narrow viewports
Optional gamepad permissions gracefully fall back to keyboard/touch if the browser denies them. A lost WebGL context pauses gameplay and the countdown, presents a recovery message, and rebuilds graphics when the browser restores the context; players explicitly resume afterwards. If restoration fails, reload from saved completed progress. Compressed 640×360 and mobile landscape layout remains within the iframe; no change to game difficulty, content, audio, scoring or movement. This is an offline local candidate, not a portal SDK integration or platform acceptance.

### Performance scoring (review candidate)
New route depth earns points once, along with objectives and successful escapes. Finishing with at least 45% of the clock remaining earns Gold, at least 25% earns Silver, otherwise Bronze; a bounded time bonus rewards fast clears. New performance best scores use a separate local namespace so existing unlocks and old best scores are not erased or mixed.

Optional **Rush** mode is selected from the menu and retained locally. It restores the original full guardian pressure rate and reduces the Standard countdown by 15%. Geometry and movement are unchanged; Standard remains the default, retries retain their mode, and performance records are kept separate.

Stage 13 onward can generate longer four-ring routes earlier, with staggered branch depths and offset junctions rather than only symmetric left/right pairs. The 15-pad/4-guardian scene caps and automatic reachability checks remain in place. Opening campaign stages and their seed layouts are unchanged.

The pause, retry and victory screens now offer Stage Select without a page reload. Returning ends the current attempt while retaining all completed unlocks and saved performances.

### Input and action feedback review
Both modes now share an exclusive touch joystick with a small radial centre deadzone, valid diagonal bounds and cancellation when the screen pauses or changes mode. Touch release, focus loss and recovery do not retain old pointer ownership. Keyboard menu controls retain their native behaviour. Campaign actions now display actual vault/air dash readiness, cooldown or nearby guardian warning, with a distinct extra ring for a relay that is currently solid and a mint ring when the exit is unlocked. Physics, collision rules and action timing are unchanged.

## Copyright

Copyright © 2027 Sanjiv Prasad. All rights reserved. See [COPYRIGHT.md](COPYRIGHT.md) for permitted personal gameplay and applicable exceptions.
