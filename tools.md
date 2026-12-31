# AgriDisaster Rescue — Development Tools and Asset Requirements

## 1. Purpose
This document lists only the tools and production resources useful for building this game. The recommendations are a baseline and may be adapted to the project's existing technology.

## 2. Core development tools
- **Visual Studio Code:** code editing.
- **Phaser 3:** recommended 2D browser-game framework.
- **JavaScript / TypeScript:** game logic.
- **Vite:** local development and production builds.
- **Git and GitHub:** source control and collaboration.
- **Browser developer tools:** debugging and performance checks.

If the game is being built in Unity, Godot or another engine already selected by the project, use that engine's native scene, input, animation and asset systems instead of adding Phaser.

## 3. Art and UI tools
- Figma or Penpot for screen layouts and UI prototypes.
- Krita, GIMP or Affinity Photo for textures and raster art.
- Inkscape for vector icons and diagrams.
- Aseprite or equivalent for pixel/frame-based sprites if that style is chosen.
- Blender only if 3D models or rendered 3D assets are required.

## 4. Audio tools
- Audacity for recording, trimming and editing sound effects.
- Reaper or another digital audio workstation for more involved mixing.
- Licensed or original audio libraries for ambience, music and effects.

## 5. Required asset groups
### Farm environments
Fields, crops at healthy and damaged stages, farmhouses, barns, kraals, poultry housing, fences, gates, water points, irrigation, drainage, roads, soil, grassland and storage.

### Hazard visuals
Drought, flood, waterlogging, hail, heat, wind, storms, fire, smoke, pests, crop disease symptoms, livestock disease cues, erosion and contaminated-water warnings.

### Predator and wildlife visuals
Wildlife silhouettes, tracks, signs of disturbed fencing, secure enclosures and safe-distance indicators. Use locally appropriate species. Avoid graphic attacks and visuals that imply players should approach or harm wildlife.

### Characters and animals
Farmers, responders, livestock and wildlife with clear, readable animations and non-graphic distress states.

### UI
Hazard icons, mission markers, tool icons, resource indicators, checkpoint illustrations, badges, stars, warning states and result screens.

## 6. Content authoring
Store hazard facts and level content as structured data, not duplicated strings throughout gameplay code.

Suggested fields:
- Hazard ID and category
- Level ID and chapter ID
- Learning objectives and concept IDs
- Scenario and mission objectives
- Warning signs and safe actions
- Unsafe actions and feedback
- Source references, reviewer and review date

Question records should include question ID, checkpoint group, source level IDs, concept IDs, type, prompt, choices, correct answer, explanation and difficulty.

## 7. QA and release tools
Use automated tests for progression and checkpoint logic, browser/device testing, accessibility checks, asset compression, performance profiling and a content review checklist.

## 8. Asset licensing
Use original, commissioned, public-domain or correctly licensed assets. Record creator, source, licence and attribution requirements. Do not copy artwork, characters, music, maps or UI from other games.
