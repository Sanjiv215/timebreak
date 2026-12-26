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
