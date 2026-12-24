# AQUA RESCUE V4.5.0 · Match & Cascade
Adds difficulty-based connected tile removal, timed streak rewards and deterministic no-deadlock recovery. The V4.4 physical simulation and artwork are used verbatim; the V4.4.1 viewport and overlay layout are retained. The only physical-board-related change is which occupied tiles the player may break; automatic recovery changes colours, never positions or grains. All previous version paths and the same PWA manifest, storage key, data schema and icons are preserved. Old scores remain; new chain bonuses make scores across versions not directly comparable. Online launch uses the existing blog anchor, offline launches this new entry.
# AQUA RESCUE · Responsive Fit V4.4.1

UI-only maintenance release. The V4.4.0 engine and art files are used verbatim. Existing storage schema, PWA manifest, icons, score, stage, difficulty, and physics remain unchanged. The HUD/tool/control panels use their own width; the board fits the real available host height. Short viewports may scroll naturally. The bounded result card keeps the action buttons visible and scrolls only its explanatory section. The flattened pill buttons retain accessible short names and no-overlap flex/grid sizing. Overlays scale by board size rather than viewport width.

For Blogger use aquarium-v441.html?embed=1&v=4.4.1 and matching bridge/style from the supplied full text. The new entry avoids mixed versions. Old version paths preserved.

## V4.4 physics reference

# AQUA RESCUE · Balanced Gravity V4.4.0

Original BiteVoyage sand-contact survival puzzle. A sealed aquarium and one-cell-step movable piston; left movement requires direct supported grain contact, blocked or congested reachable lower gravity-space and 12 consecutive jam ticks. An open drain no longer bypasses a dense pile (88% connected occupancy, at least 160 grains, at least 8 supported contact rows); genuinely rapid drainage reduces pressure. Return safely displaces adjacent grains one cell into empty cells only, conserving every grain. No water/oxygen drainage mechanic. Clear 63 crystals to open real sand paths; timed modes 30/60/90 seconds, endless and healing, announced refill waves, blast/drill/valve. The pressure model is a game approximation, not engineering analysis.

Deploy all contents to the root of the existing bitevoyage-aqua-rescue repository without deleting unrelated files. Previous engines and save keys are preserved via pressure-v30.html, drain-v21.html and classic.html. V4 uses bv.aqua.sand.v4 and migrates older saves without changing score, stage, tiles or grains; stale pressure and active crush timers are recalculated. Existing thumbnail, icons, manifest ID and start path preserved.

Use Blogger iframe aquarium-v44.html?embed=1&v=4.4.0 and the accompanying full Blogger HTML. Verify the actual published address before relying on PWA online landing. The inherited address is in config.js and config-v40.js. If changed, update both and bump the cache revision.

V4.4 has a uniquely named entry page and visible build number. All V4.0 save data uses the same key and schema. The new Blogger bridge verifies build 4.4.0. Sand volume ramps with time, moving inlet every five seconds. Warning and one-way closure stage reserve open exit cells so existing grains can drain out without deletion. Replacement crystals require a fully empty tile. V4.0/V4.1 saves retain prior migration rules; V4.2 saves preserve the wave schedule. Previous versioned game files including aquarium-v43.html remain. Host viewport negotiation, real control-height fit, orientation, resize and delayed-settle probes remove scroll dependency; short viewports can scroll naturally to preserve usable controls. Shaded original slate gravel and crystal sprites are cached for efficient Canvas rendering.
