# AQUA RESCUE · Sand Survival V4.1.0

Original BiteVoyage sand-contact survival puzzle. A sealed aquarium and one-cell-step movable piston; supported grains physically touching the wall are the only cause of left movement. No water/oxygen drainage mechanic. Clear 63 crystals to open real sand paths; timed modes 30/60/90 seconds, endless and healing, announced refill waves, blast/drill/valve. The pressure model is a game approximation, not engineering analysis.

Deploy all contents to the root of the existing bitevoyage-aqua-rescue repository without deleting unrelated files. Previous engines and save keys are preserved via pressure-v30.html, drain-v21.html and classic.html. V4 uses bv.aqua.sand.v4 and does not reinterpret old saves. Existing thumbnail, icons, manifest ID and start path preserved.

Use Blogger iframe aquarium-v41.html?embed=1&v=4.1.0 and the accompanying full Blogger HTML. Verify the actual published address before relying on PWA online landing. The inherited address is in config.js and config-v40.js. If changed, update both and bump the cache revision.

V4.1 has a uniquely named entry page and visible build number. All V4.0 save data uses the same key and schema. A new Blogger bridge verifies build 4.1.0 and rejects old cached frames. Refill candidates must be sand-free; when a wave adds zero blocks despite empty tiles, it retries after three seconds. Source injection continues until physically blocked or manually paused.
