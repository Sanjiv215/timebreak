# Timebreak verification record — private playable candidate

## Independent evidence

- 256 seeded phase-graph routes across four distinct stages, 215 variants.
- 768 continuous input-driven real-time engine traversals (64 seeds × 4 stages × 30/60/120Hz), no teleport; required relays, exit and boss completion. Guardian pursuit bounded; boss cooldown, shockwave loss, retry and post-defeat HP regressions pass.
- Eight original Blender LOD meshes validated by reimport, 5,552 triangles across both detail variants. Two independent native Blender builds reproduced all eight GLBs and all eight neutral mesh exports byte-for-byte. Packed quantized game normals/material groups and triangle counts validated.
- Actual game geometry from four maps × two timeline phases × desktop/mobile yielded 16 native offscreen GLES scene passes. Those render the exact scene with real directional shadow map/PCF, procedural roughness and normal relief, local lighting, real instancing, particles and two-pass bloom/color grade. The native harness uses a 1024 shadow map; the game adapts shadow resolution by viewport. The conduit has procedural water wave/Fresnel shading; it is not ray-traced reflection.
- Native software desktop samples 63–189ms; mobile 31–88ms. Shadow-only pixel changes 11.23–17.75% desktop / 8.38–23.61% mobile; local light+particles 10.5–36.83% / 11.86–29.58%; bloom-only 1.94–13.5% / 4.91–9.5%. These are native GLES scene samples, **not actual device FPS**.
- Real isolated Chromium (WebGL 1, SwiftShader software renderer) passed **all ten** simulated viewport checks, first-run tutorial, locked stages, phase switch, jump, pause/resume, keyboard movement, touch buttons, synthetic Gamepad API shift and separate actual browser starts/rendering for all 4 stages. No GL errors, uncaught page/console errors, horizontal/vertical overflow or external requests. Direct `file://` entry verified in Chromium, including keyboard movement/action and zero external requests. Browser stage-selection test uses synthetic saved progress; physical unlocks are covered by native engine tests.
- Internal pixel cap ~1.7 million, aspect preserved; measured frame interval drives adaptive quality, high-quality can recover on fast hardware; fixed 60Hz simulation substeps independent of render cadence, bounded catch-up and paused/idle rendering. No active FPS cap. Warm software browser interval samples ~205ms mobile and ~90ms desktop with adaptive downscaling. These are **not smartphone/retail GPU performance** and do not prove 30/60 FPS targets. No actual TV/handset/controller tested.

| Browser viewport | Input context | Initial internal render | After measured actions | Result |
|---|---|---|---|---|
| 360×640 | Touch emulation | 389×628 | 389×628 | Pass |
| 390×844 | Touch emulation | 422×859 | 260×528 | Pass |
| 844×390 | Touch emulation | 945×368 | 581×226 | Pass |
| 768×1024 | Touch emulation | 839×877 | 688×720 | Pass |
| 1024×768 | Touch emulation | 1128×658 | 926×540 | Pass |
| 1280×720 | Keyboard | 1013×468 | 565×261 | Pass |
| 1280×900 | Keyboard | 1178×682 | 848×491 | Pass |
| 1920×1080 | Keyboard | 1803×862 | 1298×620 | Pass |
| 2560×1440 | Keyboard | 1882×902 | 1882×902 | Pass |
| 3840×2160 | Keyboard | 1536×1106 | 1536×1106 | Pass |

## Reproducibility

The portable source ZIP has no runtime dependencies and no generated Blender binary/temporary QA artifacts. All runtime file digests in SHA256SUMS match the tested build. Original source-only private history audited; no credential markers, private path, unrelated file, third-party assets or audio identified. The scanner is a conservative supplemental check, not a guarantee.

## Outstanding before any public release

Owner human playtest/art and fun acceptance, actual target hardware FPS/thermal profiling and physical mobile/TV/controller coverage, longer sessions and repeated restart memory analysis, wider browser (including Safari) and iframe/host portal policy testing, accessibility/novice user review, confirmed public license/title listing decisions, GitHub authenticated creation/push. No website hosting, public repository or game-portal publication occurred. The project is a qualified private review build, not a market-ready release.

## Endless progression upgrade — owner accepted opening game, requested a little more challenge

The original four levels and controls remain; the next four expedition types lead into an endless seeded generation system. This record is a new candidate, separate from the prior accepted game and its earlier ten-viewport/native Blender evidence above.

- Generated stages 5–8: Echo Junction, Sundown Reservoir, Skyline Relay, Rift Guardian. Continue after either guardian encounter; no finite campaign-end message at stage 4 or 8. Restart preserves seed. Menus keep opening four and up to four recent expedition buttons, and resume highest unlocked stage. Saved data remains bounded.
- Original four graph tests (256) and physical routes (768) still pass. Generated sample: **266 reachable seeded graphs, 266 distinct layouts; 798 input-driven routes** at 30/60/120 Hz. Maximum generated physical traversal 23.73 s versus 15.6 s original sample; minimum generated test time headroom 27.97 s. A 24-level consecutive graph progression, level 1,000,001, and safe integer upper endpoint checks pass; scene size <=15 pads and <=4 guardian drones across tested sample. Difficulty increases modestly and is capped, not runaway HP/speed.
- 36 runtime geometry/UI fixtures across nine original/generated stage indices, two timelines, desktop/mobile passed before a generated-level sightline fix; 12 generated fixture rechecks after raising decorative beams passed on final geometry. No change to the accepted original stage geometry/art. Screenshots show unobstructed route in generated reactor.
- Final actual offline Chromium file entry: synthetic input driver advanced original boss Stage 4 through Stage 8 boss and clicked the real advance button into Stage 9; state and saved unlock were verified. The driver calls public engine movement/phase/jump functions at accelerated fixed steps without teleporting or setting win state. It is QA-only, not part of the game runtime. User controls, pause/resume and synthetic gamepad input passed.
- Final real browser Stage 20 rendering and controls passed at 1280×720, 390×844, 844×390, 768×1024 and 3840×2160 with no page/console/GL errors, external requests or viewport overflow. Stage 20 loaded from synthetic saved progress (real Stage 4→9 transition separately verified). No physical phone, TV, controller, hardware FPS or Safari performance claim. User playtest of this new challenge balance remains the decisive next quality check.

No hosted service, publication, portal integration, purchase, external assets, music or personal data added. Existing original procedural Blender generation source remains reproducible and unchanged.

## Stage 1 discoverability follow-up

Owner reported seeing one objective despite 0/2. Actual offline browser reproduction in original V1 and pre-cue V2 verified both relays physically exist, at left Origin and right Echo; the old renderer showed only the active phase's tiny relay model and it visually blended with decorative lamps. No missing objective or physics defect. Added large color-specific non-collidable waypoint rings in both phases, a persistent filled/hollow phase and direction guide, and clearer first-stage instructions. Collected waypoint disappears; guide then identifies only the remaining relay. Actual collection still requires correct phase and reach; sequence stages only mark the next relay.

Final exact browser: both markers visibly indicated in both phases at 1280×720, 390×844, 844×390, 768×1024, 3840×2160. Actual browser fixed-step input driver collected one relay, observed only remaining guide and blue ring, completed both 2/2 and cleared Stage 1 without teleport or setting win state. Same exact candidate also passed actual Stage 4 through 8 clears and transition into Stage 9; all five Stage 20 responsive/offline viewport checks passed with no page/console/GL errors, external requests or overflow. Original physical routes 768/768, generated 798/798, 266 seeded distinct layouts, 16 focused original/generated native geometry/phase/viewport fixtures passed. Desktop/portrait screenshots visually inspected. No changes to gameplay difficulty, collision, route generation, timers or original Blender assets for this fix. New owner playtest pending.

## V1.4.1 local review — Time Heist
- Campaign-only visual pass and title display. Campaign and Heist physics/world/audio source are byte-identical to V1.4.0. Save keys unchanged. No remote publishing.
- 144 layouts: 1,583 previous lamp footprint intrusions into reachable route volumes; zero after relocating decorative instances. Filter decorative geometry crossing either phase's path. Intentional vaults remain solid; apply high-contrast hazard stripe and use Space. No change to difficulty.
- Single-level deck, eliminated intersecting decorative bridge overlays; Mirror Conduit water backdrop uses a smooth non-grid material and Echo path is visibly brighter cyan. Before/after normal game screenshots in Campaign QA. Stage 2 seed 1460 complete with all three relays in 17.87s, timer budget 52.65s. Exact owner-reported jump grid artifact not reproduced in isolated Chromium; owner retest requested.
- 768 input-driven campaign routes; 798 endless physical paths, 266 layouts; 36 native fixture cases PASS. Active/inactive vault tests and Heist wall/dash tests pass. Real keyboard headless screenshots show forward, reversed face, left and right turning; idle retains heading, zero page errors. Gait uses articulated arm/leg segments, independent foot lift, lean and bob. Original audio remains intact.

## V1.4.2 difficulty regression
- Selected pressure rate 0.85 in both modes; 17.65% extra real countdown time, 15% slower campaign guardian/boss charge, longer Heist attack intervals. All stage geometry, player controls, scoring, interaction rules and visuals/audio preserved.
- Deterministic comparison to V1.4.1: 144 campaign worlds and 3 Rift Heist layouts identical excluding countdown; player movement/score identical; exact guardian speed and Heist wait ratios pass. Core, collision, phase and world tests; 768 campaign and 798 endless paths pass. Stage 2 seed 1460 complete in 17.87s within the new 61.94s budget.

## V1.4.3 reliability candidate
- Synthetic gamepad restriction and graphics pause/rebuild lifecycle tests passed. Existing 36 UI fixtures, 768 physical campaign route tests, audio/collision and Heist core tests passed.
- Actual isolated Chromium iframe (no outside network), restrictive gamepad permission header, 640×360 desktop and 390×844 / 844×390 mobile: both modes no viewport overflow; real keyboard movement/phase controls, context loss and recovery, frozen timer during graphics loss and explicit resume, zero page errors. No portal-specific SDK, ads or acceptance tested. Physical mobile and Safari/Firefox device QA remain pending.
