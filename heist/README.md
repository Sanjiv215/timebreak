# Timebreak: Rift Heist — V1.4.0 alternate gameplay mode (local audio candidate)

An alternate gameplay mode, **not** a replacement for the original v1.1.0 release. Original source and assets remain unchanged; the existing `../index.html` remains playable. Start `index.html` here, or from the cloned root serve localhost with `python3 -m http.server 8766 --bind 127.0.0.1` and navigate to `http://127.0.0.1:8766/heist/`.

- WASD / arrows or touch joystick: move. Q or Shift: phase, 1.5s recharge. Space or Dash: dodge, 2s recharge. Escape / Pause: stop simulation. No falling or new controls.
- Collect glowing diamond cores, then enter the lit BANK ring to extract. A second core multiplies the whole haul by 1.5; four can multiply by 2.5. Choosing to bank early is always valid. More cargo increases attack pressure. Gate changes every 13s. Cores marked O/E need their matching timeline.
- Hunters, sweeps and pulse strikes telegraph before their damage window and lock to the phase at warning onset. Shift, dash, or visibly leave the mark. First hit confiscates the latest core and gives a 2.5s recovery shield. Second hit or time expiry loses unbanked cargo. Retry preserves layout; successful Next Arena advances through three authored layouts with rotated hazard order/gates. Local best score uses a new, separate key, leaving public save progress unchanged.
- All 3 authored arenas have four differently valued cores and two extraction gates. Phasing is tactical rather than mandatory path traversal. Original Blender sentinel mesh is reused; procedural primitive scene now has original procedural sound effects. No external dependency, account, provider or network request. No game portal publication implied.

## Verify

Run `node heist/core.test.cjs` from the cloned root. The optional browser QA in `heist/browser-qa.mjs` uses an already-installed Playwright and Chromium and an ephemeral localhost-only server. Set `PLAYWRIGHT_MODULE`, `CHROMIUM_EXECUTABLE`, and `HEIST_QA_DIR` to known local paths. The test uses real keyboard movement and touch pointer movement, not game-state injection, and reads observable position/cargo for assertions.

Suggested playtest criteria: first-time players should understand the first bank-or-push choice without instructions by 30s, choose distinct routes, and choose to retry without prompting. Technical tests do not measure fun or engagement. Prototype deliberately prioritizes mechanics and legibility over the previous game's cinematic rendering.

## V1.3 iteration: secure or push

This gameplay iteration keeps the original arenas/assets. When you reach a lit gate, the cargo score is secured and the timer pauses. Cash out to end the run or raid again: the opposite gate opens, heat increases, and remaining cargo must still be extracted before time runs out. Secured points remain even if a later leg fails. Near-miss escapes (inside a same-phase telegraph just before activation, then escaping unharmed while carrying cargo) earn +40 per streak up to +120 until banked or hit. Move faster, dash in the currently held direction, shift and dash recover faster. The HUD reports current carry, heat/bonus, secured score and danger. No external assets or network. V1.4.0 adds original local sound effects, not a soundtrack, and keeps difficulty and mechanics unchanged.

Run `node heist/core.test.cjs` for the deterministic tests. Browser QA is separate (`heist/browser-qa.mjs`) and needs an already-installed Playwright and Chromium. A browser smoke is not a human enjoyment score.
