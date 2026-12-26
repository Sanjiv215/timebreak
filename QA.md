# Verification record

## Reused checkpoint evidence

The unchanged, copied renderer modules are render-lab.js and webgl-pipeline.js from the owner-provided cinematic lab. That lab's retained native GLES evidence reports: 1024x1024 directional shadow map with 3x3 PCF; GGX/Smith/Schlick metallic-roughness and procedural relief; 22 lamp instances; local light and bounded particles; real two-pass bloom and color grade. Previously measured pixel deltas and software-frame times are in the upstream lab README. Those measurements are renderer-fixture results, not gameplay/browser FPS.

The unchanged phase-model.js plus phase-model.test.js checkpoint passes 256 deterministic routes across four stages, 215 variants, objectives, route budget/retry/unlock and rotating three-hit boss.

## New integration status

- Node checks cover four distinct deterministic real-time level maps, phase-specific bridge geometry, player jump/dash and toggle state, time failure/retry, and boss vulnerability rotation.
- The browser game wires those world/campaign modules to the reusable WebGL pipeline and renders active-phase geometry. The game integration has not been executed in a browser in this environment.
- Native shader/render proof is inherited from the standalone lab; game-specific geometry has not been run through that native harness yet.
- No visual screenshots or gameplay/frame-time measurements are claimed for Timebreak. Treat the integrated game as an unqualified private candidate pending browser QA.
