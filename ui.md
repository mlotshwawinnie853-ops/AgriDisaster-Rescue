# AgriDisaster Rescue — UI and UX Specification

## 1. Visual direction
Create a polished, lively agricultural adventure. Environments should feel grounded in Southern African farming landscapes, with attractive stylised realism: recognisable crops, livestock, farm structures, weather and wildlife, without becoming overly cartoonish or photorealistic.

Prioritise clear objectives, readable hazards, uncluttered screens and satisfying feedback.

## 2. Main navigation
- **Home / Continue**
- **Campaign Map**
- **Disaster Drills**
- **Knowledge Hub**
- **Farm & Rewards**
- **Settings**

## 3. Essential screens
### Splash and loading
Show the game logo, a short animation, loading progress and optional rotating preparedness tip.

### Home
Make Continue the primary action. Show campaign progress, a featured drill, latest achievement and quick access to the Knowledge Hub.

### Campaign map
Display regions and hazard chapters as selectable locations. Show locked, available and completed states clearly. Do not imply that a real location is currently experiencing a disaster.

### Mission briefing
Include mission title, hazard category, short scenario, objective, safety reminder, available resources and Start button.

### Gameplay HUD
Keep the objective, progress, resource count, pause control and hazard indicator visible. Use a timer only when time pressure is part of the learning objective.

### Mission result
Show outcome, objectives completed, points/stars earned, a short explanation, and Retry / Continue / Learn More actions.

### Knowledge checkpoint pop-up
This is a signature feature.
- Heading: **Knowledge Checkpoint**
- Scope label, e.g. **Review: Levels 1–5**
- One question at a time
- Optional image or scenario illustration
- Large answer choices
- Submit button
- Correct/incorrect feedback and explanation
- Question progress
- Final result and review option

Never reveal the correct answer before submission. Keep the checkpoint readable on a phone.

### Knowledge Hub
Each entry should explain what the hazard is, warning signs, possible farm impacts, prevention, safe response, recovery and when to seek help. Store sources and review dates in the content record.

### Rewards
Show badges, earned/locked cosmetics, resilience points and clear descriptions of how rewards are earned.

## 4. Checkpoint flow
1. Completing every fifth level pauses the campaign.
2. Show a brief checkpoint introduction.
3. Present questions one at a time.
4. Player selects and submits an answer.
5. Display feedback and a concise explanation.
6. Continue until all questions are answered.
7. Show score and concepts to review.
8. Return to the campaign and continue progression.

## 5. Interaction rules
- Tap/click to inspect, select and use objects.
- Drag actions should have a tap alternative.
- Show progress during hold actions.
- Confirm irreversible choices.
- Pause gameplay for important safety information.
- Hints should guide without automatically giving away every answer.

## 6. Responsive design
### Mobile
Use large touch targets, safe margins and portrait-first menus. Choose portrait or landscape gameplay per mechanic. Avoid crowded HUDs and tiny text.

### Desktop
Support mouse and keyboard. Use additional width for mission information without shrinking the play area.

## 7. Accessibility
Provide scalable text, high contrast, captions, text equivalents for audio alerts, distinct icons/patterns for hazards, reduced motion, pause controls and no mandatory rapid tapping. Do not communicate essential information through colour or sound alone.

## 8. Component states
Design default, focus/hover, pressed, disabled, loading, success, error, locked and completed states for interactive components.
