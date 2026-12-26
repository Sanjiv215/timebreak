# Timebreak — Two worlds, one way out

An original real-time WebGL 1 phase-switch escape game. Move freely through four distinct stages, switch instantly between Origin and Echo timelines to reveal different bridges, vault hazards, pulse fictional guardians by changing into their exposed phase, complete each stage objective, then reach its exit. The final Sentinel Core stage has two shield nodes and a three-hit rotating-vulnerability guardian.

## Run

Open index.html in a WebGL 1 capable browser. No install, server, network, account or external asset is needed. If file URLs are disabled, run python3 -m http.server 8766 --bind 127.0.0.1 from this folder and open http://127.0.0.1:8766/.

## Controls

- Desktop: WASD or arrows to move; Q or Tab to switch timeline; Space to vault/dash, or pulse a nearby guardian by switching phase; Escape pauses.
- Touch: virtual joystick, Timeline and Action buttons.

## Offline checks

Run node phase-model.test.js, node timebreak-world.test.js, and node timebreak-core.test.js. The cinematic renderer files are the original private tested WebGL 1 renderer; see QA.md for the exact distinction between native GL evidence and browser qualification. Silent by design; no external music, assets, SDKs or network requests.
