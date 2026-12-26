# Timebreak original Blender kit

Native Blender 4.3.2 generated four original, stylized industrial sci-fi meshes in midnight alloy/copper with amber and indigo timeline cues. No third-party assets or music.

* phase_gate: 1564 / 612 triangles
* relay: 920 / 268
* sentinel: 1012 / 384
* platform: 528 / 264

LOD0 close, LOD1 far/mobile, 4024 / 1528 triangles per full set. All eight self-contained glTF 2.0 binary files were independently reimported into Blender; triangle counts equal neutral mesh exports, finite bounds, embedded procedural 128px roughness and tangent-space normal maps, principled metallic/roughness and emission materials. Maps are generated deterministic microfinish textures, not hand-painted or photogrammetry. GLB normal texture support requires proper tangent calculation in the receiving renderer. The .blend is editable original geometry/materials; PNG is native Blender Workbench geometry preview, not final PBR in-game lighting. No browser or frame-time claims.

Integration: use the real GLB in a glTF-compatible engine (meters, Y-up), or use group-by-material triangle arrays in .mesh.json (Y-up, positions/normals, no UVs; current procedural shader materials can substitute). Choose based on distance and device budget, batch repeated asset meshes; use simple game collision primitives independent of decorative detail. Do not instantiate meshes as dozens of per-object draw calls every frame. Gate/relay/guardian visually represent phase-specific gameplay; keep hover movement/collision/bloom/phase visibility within the game engine. Do not replace or move source assets without integration qualification.
Build: blender -b --python build-assets.py
Verify: blender -b --python verify-assets.py

Reproducibility: `python3 reproduce.py` creates two isolated fresh export directories, compares triangle counts and neutral mesh SHA-256s, and reports GLB byte identity. Verified with Blender 4.3.2: 8/8 mesh digests and 8/8 GLB byte digests repeat. Proprietary Blender scene binary and preview remain optional local generated artifacts, not tracked. Original procedural models/materials were created for Timebreak; no external model, texture or audio imports. Public project licensing is an owner decision.
