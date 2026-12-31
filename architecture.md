# AgriDisaster Rescue — Software Architecture

## 1. Architecture goals
Build a modular game that can add hazards, regions, levels, question sets and rewards without rewriting core gameplay. Separate game rules from educational content and presentation.

## 2. Recommended baseline
For a 2D browser/mobile-friendly game:
- Phaser 3 for scenes, rendering, input and lightweight physics.
- TypeScript or JavaScript for game logic.
- Vite for development and builds.
- HTML/CSS for menus and responsive interface where useful.
- LocalStorage or IndexedDB for local progress.
- Git for version control.

If the project already uses another engine, retain it where practical. Do not mix multiple game engines without a clear technical reason.

## 3. High-level modules
- **App / Boot:** Initialise settings, assets and saved data.
- **Scene Manager:** Move between menu, map, briefing, gameplay and results.
- **Campaign Manager:** Unlock chapters and levels.
- **Mission Engine:** Run objectives, interactions, timers and outcomes.
- **Hazard Content:** Load hazard facts, scenarios, warning signs and response options.
- **Checkpoint Engine:** Trigger every five completed levels and select eligible questions.
- **Question Bank:** Store questions, answer choices, explanations and concept links.
- **Reward Manager:** Calculate points, stars, badges and unlocks.
- **Save Manager:** Persist progress, settings and checkpoint history.
- **Audio Manager:** Music, ambience, effects and volume settings.
- **Analytics (optional):** Collect privacy-conscious gameplay and learning metrics.

## 4. Data-driven content
Keep levels and questions in JSON or another structured content format.

Example level record:
```json
{
  "levelId": "drought_01",
  "chapterId": "drought",
  "hazardId": "drought",
  "title": "The Wilting Field",
  "learningObjectives": ["recognise_water_stress"],
  "scenario": "Several maize plants are wilting during a dry spell.",
  "objectives": ["inspect_field", "identify_water_stress"],
  "conceptIds": ["water_stress_signs"],
  "completionReward": 50
}
```

Example question record:
```json
{
  "questionId": "drought_q01",
  "checkpointGroupId": "drought_levels_01_05",
  "sourceLevelIds": ["drought_01", "drought_02", "drought_03", "drought_04", "drought_05"],
  "conceptIds": ["water_stress_signs", "water_conservation"],
  "type": "multiple_choice",
  "prompt": "Which action can help reduce water stress?",
  "options": [
    {"id": "a", "text": "Ignore the warning"},
    {"id": "b", "text": "Conserve available water and use an appropriate irrigation method"}
  ],
  "correctOptionId": "b",
  "explanation": "Appropriate water management can reduce further crop water stress."
}
```

## 5. Five-level checkpoint logic
- Store completed level IDs and their concept IDs.
- When a level completion is committed, check whether the total completed campaign level count has crossed a new multiple of five.
- Trigger only once for each checkpoint group.
- Select questions whose `sourceLevelIds` belong to the previous five-level block.
- Validate that each question's concepts were taught in that block.
- Save answers, score, review concepts and completion state.
- On app restart, resume an unfinished checkpoint rather than silently skipping it.

Do not select questions randomly from the entire game. Question selection must be constrained to the previous five levels.

## 6. Save data
Persist:
- Player settings.
- Campaign and level progress.
- Unlocked regions and content.
- Currency and earned rewards.
- Checkpoint completion records and results.
- Concepts flagged for review.

Use versioned save data and safe migration when the schema changes. Avoid storing unnecessary personal information.

## 7. Mission outcome model
Represent actions with clear outcomes such as objective completion, resource changes, safety status and farm condition. Use deterministic rules for core educational outcomes so the same decision has a consistent result.

## 8. Offline support
Core campaign content and local progress should work offline after assets are installed. Optional updates, cloud sync or leaderboards may require connectivity. Clearly show when a feature is unavailable offline.

## 9. Testing
Test:
- Checkpoint triggers at levels 5, 10, 15 and onward.
- No duplicate checkpoint after reload.
- Every question maps to the previous five levels.
- Save/load during a mission and checkpoint.
- Resource limits and mission failure states.
- Touch, mouse and keyboard controls.
- Small screens and low-performance devices.
- Audio settings and accessibility options.

## 10. Security and privacy
Validate content data, avoid collecting sensitive personal information, and do not expose secrets in client code. If analytics or accounts are added, provide transparent privacy information and collect only what is necessary.
