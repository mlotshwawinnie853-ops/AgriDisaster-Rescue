import { getSave } from '../core/state';

export type Region = 'dryland' | 'riverland' | 'woodland';
/** Visual setting of the mission scene. */
export type Environment = 'field' | 'kraal' | 'grazing' | 'store';
export type HazardCategory = 'weather' | 'biological' | 'wildlife';

export interface Clue {
  id: string;
  /** Position inside the mission scene, 0..1 on each axis. */
  fx: number;
  fy: number;
  icon: string;
  label: string;
  detail: string;
  optional?: boolean;
}

export interface ResponseOption {
  id: string;
  text: string;
  correct: boolean;
  feedback: string;
}

export interface ActivityTarget {
  id: string;
  /** Position inside the mission scene, 0..1 on each axis. */
  fx: number;
  fy: number;
  icon: string;
  label: string;
  /** A decoy target that must not be touched. */
  decoy?: boolean;
  decoyText?: string;
}

export interface ActivityDef {
  /** drag: carry the tool to each target. pull: tap each target directly. */
  kind: 'drag' | 'pull';
  title: string;
  prompt: string;
  toolIcon?: string;
  toolLabel?: string;
  targets: ActivityTarget[];
  doneText: string;
}

export interface LevelDef {
  levelId: string;
  chapterId: string;
  hazardId: string;
  title: string;
  region: Region;
  environment: Environment;
  hazardLabel: string;
  scenario: string;
  safetyReminder: string;
  clues: Clue[];
  requiredClueIds: string[];
  responsePrompt: string;
  options: ResponseOption[];
  activity: ActivityDef;
  takeaway: string;
  conceptIds: string[];
}

export interface ChapterDef {
  chapterId: string;
  title: string;
  hazardId: string;
  hazardLabel: string;
  category: HazardCategory;
  icon: string;
  region: Region;
  regionName: string;
  description: string;
  badgeId: string;
  checkpointGroupId: string;
  groupLabel: string;
  levels: LevelDef[];
}

export const CHAPTERS: ChapterDef[] = [
  {
    chapterId: 'drought',
    title: 'Chapter 1: Dry Spell',
    hazardId: 'drought',
    hazardLabel: 'Weather hazard: Drought and heat',
    category: 'weather',
    icon: '☀️',
    region: 'dryland',
    regionName: 'Dryland crop region',
    description: 'Spot water stress, protect livestock and save every drop.',
    badgeId: 'water_wise',
    checkpointGroupId: 'drought_block0',
    groupLabel: 'Review: Levels 1–5',
    levels: [
      {
        levelId: 'drought_01',
        chapterId: 'drought',
        hazardId: 'drought',
        title: 'The Wilting Field',
        region: 'dryland',
        environment: 'field',
        hazardLabel: 'Drought',
        scenario: 'A dry spell has hit the dryland farm. Several maize plants look stressed.',
        safetyReminder: 'Do not use chemicals without advice. Ask the extension officer first.',
        clues: [
          {
            id: 'curled_leaves',
            fx: 0.3,
            fy: 0.62,
            icon: '🌿',
            label: 'Curled leaves',
            detail: 'The maize leaves curl and roll up in the midday heat. This is a common sign of water stress.',
          },
          {
            id: 'dry_soil',
            fx: 0.68,
            fy: 0.78,
            icon: '🪨',
            label: 'Dry soil',
            detail: 'The soil is dry and cracked, even below the surface. Roots cannot find enough water.',
          },
          {
            id: 'wilting_row',
            fx: 0.55,
            fy: 0.55,
            icon: '🌽',
            label: 'Wilting plants',
            detail: 'Young plants droop in the afternoon. Check them again in the early morning.',
            optional: true,
          },
        ],
        requiredClueIds: ['curled_leaves', 'dry_soil'],
        responsePrompt: 'What is the safest first step for the farmer?',
        options: [
          {
            id: 'a',
            text: 'Ignore the field and wait for the rain.',
            correct: false,
            feedback: 'Waiting can let water stress become worse. Early action protects the crop.',
          },
          {
            id: 'b',
            text: 'Check the soil moisture at root depth and ask the extension officer for advice.',
            correct: true,
            feedback: 'Good. Check the actual soil moisture, then get local expert advice on the next step.',
          },
          {
            id: 'c',
            text: 'Flood the whole field with all the water at noon.',
            correct: false,
            feedback: 'Watering heavily at noon loses water to evaporation and can waste a scarce supply.',
          },
        ],
        activity: {
          kind: 'drag',
          title: 'Water the thirsty maize',
          prompt: 'Drag the watering can to each dry maize plant.',
          toolIcon: '💧',
          toolLabel: 'Watering can',
          targets: [
            { id: 'w1', fx: 0.14, fy: 0.86, icon: '🌽', label: 'Dry maize plant' },
            { id: 'w2', fx: 0.42, fy: 0.88, icon: '🌽', label: 'Dry maize plant' },
            { id: 'w3', fx: 0.86, fy: 0.86, icon: '🌽', label: 'Dry maize plant' },
          ],
          doneText: 'Watered. Give the plants a drink in the cool part of the day.',
        },
        takeaway: 'Curled leaves and dry soil are warning signs of water stress. Check the soil and get advice early.',
        conceptIds: ['water_stress_signs'],
      },
      {
        levelId: 'drought_02',
        chapterId: 'drought',
        hazardId: 'drought',
        title: 'Water for the Herd',
        region: 'dryland',
        environment: 'kraal',
        hazardLabel: 'Drought',
        scenario: 'The farm dam is low and the trough in the cattle kraal is empty. The herd needs clean water every day.',
        safetyReminder: 'Animals need clean water. Dirty water can spread disease.',
        clues: [
          {
            id: 'empty_trough',
            fx: 0.25,
            fy: 0.72,
            icon: '🪣',
            label: 'Empty trough',
            detail: 'The drinking trough is dry. The animals have no clean water to drink.',
          },
          {
            id: 'cattle',
            fx: 0.62,
            fy: 0.7,
            icon: '🐄',
            label: 'Thirsty cattle',
            detail: 'The cattle gather at the empty trough and look restless. They are waiting for water.',
          },
          {
            id: 'low_dam',
            fx: 0.85,
            fy: 0.55,
            icon: '💧',
            label: 'Low dam level',
            detail: 'The earth dam shows a low water line. Less water is available than last month.',
            optional: true,
          },
        ],
        requiredClueIds: ['empty_trough', 'cattle'],
        responsePrompt: 'What should the farmer do for the herd today?',
        options: [
          {
            id: 'a',
            text: 'Give clean water in a shaded place and plan water rationing with the vet or extension officer.',
            correct: true,
            feedback: 'Yes. Clean water in shade protects the animals, and a plan helps the farm get through the dry spell.',
          },
          {
            id: 'b',
            text: 'Let the cattle drink from a muddy puddle.',
            correct: false,
            feedback: 'Muddy water can carry disease and may make the animals sick.',
          },
          {
            id: 'c',
            text: 'Wait until the dam is completely dry.',
            correct: false,
            feedback: 'Waiting puts animal welfare at risk. Act before the water runs out.',
          },
        ],
        activity: {
          kind: 'drag',
          title: 'Give the herd clean water',
          prompt: 'Drag the bucket of clean water to each empty trough in the kraal.',
          toolIcon: '🪣',
          toolLabel: 'Clean water',
          targets: [
            { id: 't1', fx: 0.16, fy: 0.86, icon: '🪣', label: 'Empty trough' },
            { id: 't2', fx: 0.44, fy: 0.88, icon: '🪣', label: 'Empty trough' },
            { id: 't3', fx: 0.78, fy: 0.86, icon: '🪣', label: 'Empty trough' },
          ],
          doneText: 'The troughs are full of clean water in the shade.',
        },
        takeaway: 'Livestock need clean water daily. Give water in shade and plan ahead when the supply is low.',
        conceptIds: ['livestock_water_needs'],
      },
      {
        levelId: 'drought_03',
        chapterId: 'drought',
        hazardId: 'drought',
        title: 'Saving Every Drop',
        region: 'dryland',
        environment: 'field',
        hazardLabel: 'Drought',
        scenario: 'The farm has little water left. The farmer wants to use it well.',
        safetyReminder: 'Fix leaks before the dry season gets worse.',
        clues: [
          {
            id: 'bare_soil',
            fx: 0.33,
            fy: 0.75,
            icon: '🏜️',
            label: 'Bare soil',
            detail: 'The soil is bare. Sun and wind dry it quickly and water runs off.',
          },
          {
            id: 'leaking_tap',
            fx: 0.7,
            fy: 0.55,
            icon: '🚰',
            label: 'Leaking tap',
            detail: 'Water drips from a tap at the vegetable plot. A small leak wastes many litres each day.',
          },
          {
            id: 'drip_line',
            fx: 0.55,
            fy: 0.82,
            icon: '💦',
            label: 'Drip line',
            detail: 'A drip line places water near the roots, where plants can use it best.',
            optional: true,
          },
        ],
        requiredClueIds: ['bare_soil', 'leaking_tap'],
        responsePrompt: 'Which plan saves the most water?',
        options: [
          {
            id: 'a',
            text: 'Water at midday with a wide sprinkler.',
            correct: false,
            feedback: 'Much water is lost to evaporation at midday. Water in the cool part of the day.',
          },
          {
            id: 'b',
            text: 'Remove crop residues and leave the soil bare.',
            correct: false,
            feedback: 'Bare soil dries out faster. Covering the soil with mulch holds water in.',
          },
          {
            id: 'c',
            text: 'Fix leaks, cover bare soil with mulch and use drip irrigation in the cool part of the day.',
            correct: true,
            feedback: 'Good plan. Less waste, less evaporation and water goes straight to the roots.',
          },
        ],
        activity: {
          kind: 'drag',
          title: 'Cover the bare soil with mulch',
          prompt: 'Drag the mulch to each bare patch of soil.',
          toolIcon: '🍂',
          toolLabel: 'Mulch',
          targets: [
            { id: 'm1', fx: 0.18, fy: 0.86, icon: '🏜️', label: 'Bare soil' },
            { id: 'm2', fx: 0.46, fy: 0.88, icon: '🏜️', label: 'Bare soil' },
            { id: 'm3', fx: 0.74, fy: 0.86, icon: '🏜️', label: 'Bare soil' },
          ],
          doneText: 'Mulch covers the soil and holds in moisture.',
        },
        takeaway: 'Fix leaks, mulch bare soil and irrigate in the cool part of the day to save water.',
        conceptIds: ['water_conservation', 'efficient_irrigation'],
      },
      {
        levelId: 'drought_04',
        chapterId: 'drought',
        hazardId: 'drought',
        title: 'Heatwave Alert',
        region: 'dryland',
        environment: 'kraal',
        hazardLabel: 'Drought and heat',
        scenario: 'A heatwave is forecast for the next two days. The goats in the kraal and the people on the farm are at risk.',
        safetyReminder: 'People come first. Never leave anyone in a hot closed building.',
        clues: [
          {
            id: 'hot_sun',
            fx: 0.8,
            fy: 0.16,
            icon: '🌞',
            label: 'Harsh midday sun',
            detail: 'The sun is strong and there is little shade on the open ground.',
          },
          {
            id: 'panting_goats',
            fx: 0.35,
            fy: 0.72,
            icon: '🐐',
            label: 'Panting goats',
            detail: 'The goats breathe fast in the sun. This is a sign of heat stress.',
          },
          {
            id: 'hot_ground',
            fx: 0.6,
            fy: 0.86,
            icon: '🌡️',
            label: 'Hot ground',
            detail: 'The ground is very hot. It can harm young animals and bare feet.',
            optional: true,
          },
        ],
        requiredClueIds: ['hot_sun', 'panting_goats'],
        responsePrompt: 'What is the safest response to the heatwave?',
        options: [
          {
            id: 'a',
            text: 'Force the animals to graze in the midday sun.',
            correct: false,
            feedback: 'Midday sun increases heat stress. Graze early in the morning and late in the evening.',
          },
          {
            id: 'b',
            text: 'Give the animals cool, shaded shelter and water, and check on people and animals during the hottest hours.',
            correct: true,
            feedback: 'Yes. Shade, water and regular checks protect both people and animals.',
          },
          {
            id: 'c',
            text: 'Leave the herd in a closed shed without water.',
            correct: false,
            feedback: 'A closed, hot shed is dangerous. Air flow and clean water are needed.',
          },
        ],
        activity: {
          kind: 'drag',
          title: 'Protect the animals from the heat',
          prompt: 'Drag the water bucket to each animal in the hot kraal.',
          toolIcon: '💧',
          toolLabel: 'Cool water',
          targets: [
            { id: 'h1', fx: 0.18, fy: 0.86, icon: '🐐', label: 'Panting goat' },
            { id: 'h2', fx: 0.44, fy: 0.88, icon: '🐄', label: 'Hot cow' },
            { id: 'h3', fx: 0.74, fy: 0.86, icon: '🐐', label: 'Hot goat' },
          ],
          doneText: 'Clean water and shade protect the animals in the heat.',
        },
        takeaway: 'In a heatwave, move animals to shade, give clean water and check on people and animals.',
        conceptIds: ['heat_stress'],
      },
      {
        levelId: 'drought_05',
        chapterId: 'drought',
        hazardId: 'drought',
        title: 'After the Dry Spell',
        region: 'dryland',
        environment: 'field',
        hazardLabel: 'Drought recovery',
        scenario: 'The rains have started again. The farm must recover from the dry spell.',
        safetyReminder: 'Take your time. Healthy soil holds water for next season.',
        clues: [
          {
            id: 'surviving_plants',
            fx: 0.3,
            fy: 0.66,
            icon: '🌱',
            label: 'Surviving plants',
            detail: 'A few strong plants survived. They can supply seed or planting material.',
          },
          {
            id: 'cracked_soil',
            fx: 0.62,
            fy: 0.8,
            icon: '🪨',
            label: 'Cracked soil',
            detail: 'The soil is damaged. Without cover it will wash away in heavy rain.',
          },
          {
            id: 'compost_heap',
            fx: 0.84,
            fy: 0.62,
            icon: '🍂',
            label: 'Compost heap',
            detail: 'Compost and crop residues add nutrients and help the soil hold water.',
            optional: true,
          },
        ],
        requiredClueIds: ['surviving_plants', 'cracked_soil'],
        responsePrompt: 'Which recovery plan is best for the next season?',
        options: [
          {
            id: 'a',
            text: 'Burn crop residues and plant at once without preparing the soil.',
            correct: false,
            feedback: 'Burning removes nutrients and leaves soil exposed. Prepare the soil first.',
          },
          {
            id: 'b',
            text: 'Use all the savings on one crop.',
            correct: false,
            feedback: 'All in one crop is risky. Planning for water and soil protects the farm.',
          },
          {
            id: 'c',
            text: 'Add compost, protect the soil and choose drought-tolerant crops.',
            correct: true,
            feedback: 'Good. Healthier soil and tolerant crops make the farm stronger for the next dry spell.',
          },
        ],
        activity: {
          kind: 'drag',
          title: 'Put compost on the soil',
          prompt: 'Drag the compost to each patch of damaged soil.',
          toolIcon: '🍂',
          toolLabel: 'Compost',
          targets: [
            { id: 'c1', fx: 0.18, fy: 0.86, icon: '🪨', label: 'Damaged soil' },
            { id: 'c2', fx: 0.46, fy: 0.88, icon: '🪨', label: 'Damaged soil' },
            { id: 'c3', fx: 0.74, fy: 0.86, icon: '🪨', label: 'Damaged soil' },
          ],
          doneText: 'Compost feeds the soil and helps it hold water again.',
        },
        takeaway: 'Recovery after drought: protect the soil, add compost and choose drought-tolerant crops.',
        conceptIds: ['drought_recovery'],
      },
    ],
  },
  {
    chapterId: 'pests',
    title: 'Chapter 2: Crop Invaders',
    hazardId: 'pests',
    hazardLabel: 'Biological hazard: Crop pests and disease',
    category: 'biological',
    icon: '🐛',
    region: 'riverland',
    regionName: 'River and floodplain region',
    description: 'Find pest and disease clues early, before the harvest is lost.',
    badgeId: 'crop_detective',
    checkpointGroupId: 'pests_block1',
    groupLabel: 'Review: Levels 6–10',
    levels: [
      {
        levelId: 'pests_01',
        chapterId: 'pests',
        hazardId: 'pests',
        title: 'Holes in the Leaves',
        region: 'riverland',
        environment: 'field',
        hazardLabel: 'Crop pest',
        scenario: 'Young maize plants near the river have damaged leaves. Find out what is happening.',
        safetyReminder: 'Do not spray any chemical without the right advice and protection.',
        clues: [
          {
            id: 'leaf_holes',
            fx: 0.3,
            fy: 0.6,
            icon: '🌿',
            label: 'Ragged leaf holes',
            detail: 'Young maize leaves have ragged holes and window-like patches.',
          },
          {
            id: 'frass',
            fx: 0.58,
            fy: 0.78,
            icon: '🐛',
            label: 'Sawdust-like droppings',
            detail: 'Sawdust-like droppings sit in the whorl of the plant. This points to a caterpillar pest.',
          },
          {
            id: 'egg_mass',
            fx: 0.82,
            fy: 0.55,
            icon: '🥚',
            label: 'Egg masses',
            detail: 'Small egg masses sit on the underside of some leaves.',
            optional: true,
          },
        ],
        requiredClueIds: ['leaf_holes', 'frass'],
        responsePrompt: 'What should the farmer do next?',
        options: [
          {
            id: 'a',
            text: 'Spray any chemical left in the shed.',
            correct: false,
            feedback: 'Random chemicals can harm people, crops and helpful insects. Get advice first.',
          },
          {
            id: 'b',
            text: 'Ignore it until harvest.',
            correct: false,
            feedback: 'Pests multiply fast. Early scouting keeps the damage small.',
          },
          {
            id: 'c',
            text: 'Take photos, scout more plants and report to the extension officer before choosing a control method.',
            correct: true,
            feedback: 'Correct. Scout, record and report so the response fits the pest.',
          },
        ],
        activity: {
          kind: 'pull',
          title: 'Pick off the caterpillars by hand',
          prompt: 'Tap each caterpillar to pick it off the plant. Wear gloves and wash your hands after.',
          targets: [
            { id: 'p1', fx: 0.14, fy: 0.86, icon: '🐛', label: 'Caterpillar on a leaf' },
            { id: 'p2', fx: 0.4, fy: 0.88, icon: '🐛', label: 'Caterpillar on a leaf' },
            { id: 'p3', fx: 0.72, fy: 0.86, icon: '🐛', label: 'Caterpillar on a leaf' },
            {
              id: 'ladybird',
              fx: 0.9,
              fy: 0.68,
              icon: '🐞',
              label: 'Ladybird',
              decoy: true,
              decoyText: 'Ladybirds eat pests. Leave helpful insects on the plant.',
            },
          ],
          doneText: 'Caterpillars picked off safely. Scout again in a few days.',
        },
        takeaway: 'Scout for leaf damage and droppings early. Report to the extension officer before choosing a control method.',
        conceptIds: ['pest_scouting_signs'],
      },
      {
        levelId: 'pests_02',
        chapterId: 'pests',
        hazardId: 'pests',
        title: 'Locust Watch',
        region: 'riverland',
        environment: 'field',
        hazardLabel: 'Locust outbreak',
        scenario: 'A neighbour reports many insects on the move. Check the field carefully.',
        safetyReminder: 'Never use fire to chase locusts. It is dangerous.',
        clues: [
          {
            id: 'hopper_band',
            fx: 0.32,
            fy: 0.76,
            icon: '🦗',
            label: 'Hopper band',
            detail: 'Groups of young wingless hoppers jump along the ground near the crops.',
          },
          {
            id: 'wing_flash',
            fx: 0.7,
            fy: 0.32,
            icon: '✈️',
            label: 'Adults on the move',
            detail: 'Adult locusts fly together in the evening light. A swarm can arrive fast.',
          },
          {
            id: 'crop_damage',
            fx: 0.56,
            fy: 0.68,
            icon: '🌾',
            label: 'Chewed crops',
            detail: 'Leaves and stalks are being eaten quickly.',
            optional: true,
          },
        ],
        requiredClueIds: ['hopper_band', 'wing_flash'],
        responsePrompt: 'What is the right action for a locust sighting?',
        options: [
          {
            id: 'a',
            text: 'Chase them with fire.',
            correct: false,
            feedback: 'Fire is dangerous and can spread to crops, houses and grazing.',
          },
          {
            id: 'b',
            text: 'Report the sighting to the extension officer, protect people and feed supplies, and follow official advice.',
            correct: true,
            feedback: 'Yes. Fast reporting helps the whole area respond in a coordinated way.',
          },
          {
            id: 'c',
            text: 'Wait until they fly away.',
            correct: false,
            feedback: 'A locust outbreak can destroy a harvest in hours. Report it at once.',
          },
        ],
        activity: {
          kind: 'pull',
          title: 'Scout and record the locusts',
          prompt: 'Tap each locust group to record it. Then report the sighting to the extension officer.',
          targets: [
            { id: 'l1', fx: 0.16, fy: 0.86, icon: '🦗', label: 'Hopper group on the ground' },
            { id: 'l2', fx: 0.42, fy: 0.88, icon: '🦗', label: 'Hopper group on the ground' },
            { id: 'l3', fx: 0.76, fy: 0.86, icon: '🦗', label: 'Locusts in the crop' },
          ],
          doneText: 'Sighting recorded. Report it to the extension officer now.',
        },
        takeaway: 'Report locust sightings quickly to the extension officer. Follow official advice and keep people safe.',
        conceptIds: ['locust_reporting'],
      },
      {
        levelId: 'pests_03',
        chapterId: 'pests',
        hazardId: 'pests',
        title: 'Spot the Disease',
        region: 'riverland',
        environment: 'field',
        hazardLabel: 'Crop disease',
        scenario: 'Some plants in the plot look different from the rest. Look for disease signs.',
        safetyReminder: 'Do not share seed from sick plants.',
        clues: [
          {
            id: 'yellow_streaks',
            fx: 0.28,
            fy: 0.64,
            icon: '🌾',
            label: 'Yellow streaks',
            detail: 'Some leaves show yellow streaks along the veins.',
          },
          {
            id: 'grey_spot',
            fx: 0.62,
            fy: 0.72,
            icon: '🍂',
            label: 'Grey spots',
            detail: 'Long grey spots cover part of the leaves. This can be a sign of a fungal disease.',
          },
          {
            id: 'wet_leaves',
            fx: 0.42,
            fy: 0.48,
            icon: '💧',
            label: 'Wet leaves',
            detail: 'Wet leaves help disease spread from plant to plant.',
            optional: true,
          },
        ],
        requiredClueIds: ['yellow_streaks', 'grey_spot'],
        responsePrompt: 'What is the safest action?',
        options: [
          {
            id: 'a',
            text: 'Share seed from the sick plants with neighbours.',
            correct: false,
            feedback: 'Seed from sick plants can spread disease to other farms.',
          },
          {
            id: 'b',
            text: 'Apply a random mixture from the market.',
            correct: false,
            feedback: 'Without a correct diagnosis, a product may not help and can be harmful.',
          },
          {
            id: 'c',
            text: 'Avoid moving wet plants through the plot and ask the extension officer to identify the disease.',
            correct: true,
            feedback: 'Correct. Limit spread and get an expert to identify the disease first.',
          },
        ],
        activity: {
          kind: 'pull',
          title: 'Remove the sick plants',
          prompt: 'Tap each diseased plant to pull it out and bag it. Do not save seed from sick plants.',
          targets: [
            { id: 'd1', fx: 0.16, fy: 0.86, icon: '🍂', label: 'Diseased plant' },
            { id: 'd2', fx: 0.42, fy: 0.88, icon: '🍂', label: 'Diseased plant' },
            { id: 'd3', fx: 0.76, fy: 0.86, icon: '🍂', label: 'Diseased plant' },
          ],
          doneText: 'Sick plants removed. Wash your hands and tools after.',
        },
        takeaway: 'Disease clues: streaks, spots and wet leaves. Limit spread and get the disease identified before you act.',
        conceptIds: ['crop_disease_signs'],
      },
      {
        levelId: 'pests_04',
        chapterId: 'pests',
        hazardId: 'pests',
        title: 'The Grain Store',
        region: 'riverland',
        environment: 'store',
        hazardLabel: 'Stored grain pests',
        scenario: 'The farmer opens the grain store and finds a problem.',
        safetyReminder: 'Dry grain stores better than wet grain. Keep the store clean.',
        clues: [
          {
            id: 'grain_dust',
            fx: 0.3,
            fy: 0.7,
            icon: '🌫️',
            label: 'Grain dust',
            detail: 'Fine dust sits on top of the grain sacks.',
          },
          {
            id: 'weevils',
            fx: 0.62,
            fy: 0.62,
            icon: '🪲',
            label: 'Weevils in the grain',
            detail: 'Small beetles are inside the sacks. Stored grain pests are at work.',
          },
          {
            id: 'damp_sack',
            fx: 0.8,
            fy: 0.82,
            icon: '🛍️',
            label: 'Damp sack',
            detail: 'Some sacks sit on damp ground. Damp grain spoils quickly.',
            optional: true,
          },
        ],
        requiredClueIds: ['grain_dust', 'weevils'],
        responsePrompt: 'How should the farmer protect the harvest?',
        options: [
          {
            id: 'a',
            text: 'Dry and clean the grain, use hermetic storage, keep sacks off the floor and report heavy infestation.',
            correct: true,
            feedback: 'Good. Dry, airtight storage and raised sacks stop pests and mould.',
          },
          {
            id: 'b',
            text: 'Mix old and new grain in the same sacks.',
            correct: false,
            feedback: 'Mixing spreads pests to the clean grain.',
          },
          {
            id: 'c',
            text: 'Store the sacks on the damp ground.',
            correct: false,
            feedback: 'Damp ground spoils grain and invites mould and pests.',
          },
        ],
        activity: {
          kind: 'drag',
          title: 'Dry the damp grain sacks',
          prompt: 'Drag the sun-drying sheet to each damp sack on the store floor.',
          toolIcon: '☀️',
          toolLabel: 'Sun-dry',
          targets: [
            { id: 'g1', fx: 0.14, fy: 0.86, icon: '🛍️', label: 'Damp grain sack' },
            { id: 'g2', fx: 0.4, fy: 0.88, icon: '🛍️', label: 'Damp grain sack' },
            { id: 'g3', fx: 0.64, fy: 0.88, icon: '🛍️', label: 'Damp grain sack' },
          ],
          doneText: 'Sacks dried and kept off the damp floor.',
        },
        takeaway: 'Store grain dry and clean, in airtight bags or bins, off the floor. Report heavy infestations.',
        conceptIds: ['grain_storage_pests'],
      },
      {
        levelId: 'pests_05',
        chapterId: 'pests',
        hazardId: 'pests',
        title: 'Protecting the Harvest',
        region: 'riverland',
        environment: 'field',
        hazardLabel: 'Crop protection',
        scenario: 'The pests are under control. The farmer wants to keep the crops healthy.',
        safetyReminder: 'Use safe pest control methods first. Protect helpful insects.',
        clues: [
          {
            id: 'healthy_plants',
            fx: 0.28,
            fy: 0.64,
            icon: '🌱',
            label: 'Healthy plants',
            detail: 'The healthy plants stand strong. Regular checks keep them that way.',
          },
          {
            id: 'trap_row',
            fx: 0.58,
            fy: 0.76,
            icon: '🪤',
            label: 'Monitoring trap',
            detail: 'A trap row shows which pests are present before damage is heavy.',
          },
          {
            id: 'ladybird',
            fx: 0.8,
            fy: 0.56,
            icon: '🐞',
            label: 'Helpful insect',
            detail: 'Some insects, like ladybirds, eat crop pests. Protect them.',
            optional: true,
          },
        ],
        requiredClueIds: ['healthy_plants', 'trap_row'],
        responsePrompt: 'Which long-term plan is best?',
        options: [
          {
            id: 'a',
            text: 'Spray pesticide every week.',
            correct: false,
            feedback: 'Unnecessary sprays cost money and can kill helpful insects.',
          },
          {
            id: 'b',
            text: 'Remove all plants near the field.',
            correct: false,
            feedback: 'Removing all nearby plants removes habitat for helpful insects and can worsen erosion.',
          },
          {
            id: 'c',
            text: 'Monitor plots each week, protect helpful insects and use resistant varieties and safe methods first.',
            correct: true,
            feedback: 'Yes. Regular monitoring and safe methods keep pests low for the whole season.',
          },
        ],
        activity: {
          kind: 'pull',
          title: 'Pick off pests and protect ladybirds',
          prompt: 'Tap each pest to pick it off by hand. Leave the helpful ladybirds alone.',
          targets: [
            { id: 'pp1', fx: 0.16, fy: 0.86, icon: '🐛', label: 'Pest on a leaf' },
            { id: 'pp2', fx: 0.42, fy: 0.88, icon: '🐛', label: 'Pest on a leaf' },
            {
              id: 'goodbug',
              fx: 0.74,
              fy: 0.86,
              icon: '🐞',
              label: 'Ladybird',
              decoy: true,
              decoyText: 'Ladybirds eat pests. Protect helpful insects.',
            },
          ],
          doneText: 'Pests removed by hand. Helpful insects are safe.',
        },
        takeaway: 'Protect crops with weekly monitoring, resistant varieties and safe methods that protect helpful insects.',
        conceptIds: ['integrated_pest_management'],
      },
    ],
  },
  {
    chapterId: 'predators',
    title: 'Chapter 3: Neighbours at the Edge',
    hazardId: 'predators',
    hazardLabel: 'Wildlife: Predators and livestock',
    category: 'wildlife',
    icon: '🐾',
    region: 'woodland',
    regionName: 'Woodland-edge farm',
    description: 'Keep livestock safe and live in peace with wildlife.',
    badgeId: 'wildlife_champion',
    checkpointGroupId: 'predators_block2',
    groupLabel: 'Review: Levels 11–15',
    levels: [
      {
        levelId: 'predators_01',
        chapterId: 'predators',
        hazardId: 'predators',
        title: 'Tracks at the Kraal',
        region: 'woodland',
        environment: 'kraal',
        hazardLabel: 'Predator signs',
        scenario: 'Morning at the woodland-edge farm. Look for signs that a predator visited at night.',
        safetyReminder: 'Observe from a safe distance. Never follow or approach wild animals.',
        clues: [
          {
            id: 'tracks',
            fx: 0.3,
            fy: 0.82,
            icon: '🐾',
            label: 'Fresh tracks',
            detail: 'Fresh large paw prints cross the ground near the kraal fence.',
          },
          {
            id: 'disturbed_fence',
            fx: 0.64,
            fy: 0.6,
            icon: '🚧',
            label: 'Bent fence wires',
            detail: 'Wires are loose and a post is bent. The enclosure has a weak point.',
          },
          {
            id: 'distant_call',
            fx: 0.86,
            fy: 0.32,
            icon: '🌳',
            label: 'Night sounds',
            detail: 'Calling sounds came from the woodland edge at night.',
            optional: true,
          },
        ],
        requiredClueIds: ['tracks', 'disturbed_fence'],
        responsePrompt: 'What is the safe action at dawn?',
        options: [
          {
            id: 'a',
            text: 'Follow the tracks into the bush to find the animal.',
            correct: false,
            feedback: 'Never follow or approach dangerous wildlife. That puts people in danger.',
          },
          {
            id: 'b',
            text: 'Set poison baits near the kraal.',
            correct: false,
            feedback: 'Poison is illegal and dangerous. It can harm people, livestock and other wildlife.',
          },
          {
            id: 'c',
            text: 'Record the signs from a safe distance and report them to the wildlife authority and neighbours.',
            correct: true,
            feedback: 'Correct. Safe observation and reporting help the community respond properly.',
          },
        ],
        activity: {
          kind: 'pull',
          title: 'Record the predator signs safely',
          prompt: 'Tap each sign to record it from a safe distance. Do not follow tracks into the bush.',
          targets: [
            { id: 's1', fx: 0.16, fy: 0.86, icon: '🐾', label: 'Fresh tracks' },
            { id: 's2', fx: 0.44, fy: 0.88, icon: '🚧', label: 'Loose fence wire' },
            {
              id: 'bush',
              fx: 0.78,
              fy: 0.84,
              icon: '🌳',
              label: 'Thick bush',
              decoy: true,
              decoyText: 'Do not go into the bush. Record signs from a safe distance.',
            },
          ],
          doneText: 'Signs recorded. Report them to the wildlife authority and neighbours.',
        },
        takeaway: 'Tracks and damaged fencing are signs of a predator visit. Observe from a distance and report to the wildlife authority.',
        conceptIds: ['predator_signs'],
      },
      {
        levelId: 'predators_02',
        chapterId: 'predators',
        hazardId: 'predators',
        title: 'The Weak Fence',
        region: 'woodland',
        environment: 'kraal',
        hazardLabel: 'Livestock enclosure',
        scenario: 'The cattle kraal needs attention before night falls.',
        safetyReminder: 'Repair fences in daylight. Ask neighbours for help.',
        clues: [
          {
            id: 'broken_post',
            fx: 0.26,
            fy: 0.62,
            icon: '🪵',
            label: 'Broken post',
            detail: 'A corner post is cracked and no longer holds the wires tight.',
          },
          {
            id: 'gap',
            fx: 0.58,
            fy: 0.78,
            icon: '🚪',
            label: 'Gap in the kraal',
            detail: 'There is a gap low to the ground. A small predator could squeeze through.',
          },
          {
            id: 'loose_wire',
            fx: 0.8,
            fy: 0.55,
            icon: '🧵',
            label: 'Loose wire',
            detail: 'A loose strand hangs down and leaves the fence weak.',
            optional: true,
          },
        ],
        requiredClueIds: ['broken_post', 'gap'],
        responsePrompt: 'What should the farmer do?',
        options: [
          {
            id: 'a',
            text: 'Leave the gap; it is only small.',
            correct: false,
            feedback: 'Small gaps let predators in. Close every weak point.',
          },
          {
            id: 'b',
            text: 'Repair the kraal so that it is strong and closed every night, with help from the community.',
            correct: true,
            feedback: 'Good. Strong, closed kraals are the best first defence for livestock.',
          },
          {
            id: 'c',
            text: 'Place traps near the gap.',
            correct: false,
            feedback: 'Traps can harm people, livestock and protected wildlife. Do not use them.',
          },
        ],
        activity: {
          kind: 'drag',
          title: 'Repair the kraal fence',
          prompt: 'Drag the repair kit to each weak point in the kraal.',
          toolIcon: '🔨',
          toolLabel: 'Repair kit',
          targets: [
            { id: 'r1', fx: 0.16, fy: 0.86, icon: '🪵', label: 'Broken post' },
            { id: 'r2', fx: 0.44, fy: 0.88, icon: '🚪', label: 'Gap in the kraal' },
            { id: 'r3', fx: 0.76, fy: 0.86, icon: '🧵', label: 'Loose wire' },
          ],
          doneText: 'The kraal is strong and closed before night.',
        },
        takeaway: 'A strong, closed kraal is the first defence. Repair weak points in daylight with community help.',
        conceptIds: ['secure_enclosures'],
      },
      {
        levelId: 'predators_03',
        chapterId: 'predators',
        hazardId: 'predators',
        title: 'Night Watch',
        region: 'woodland',
        environment: 'kraal',
        hazardLabel: 'Night security',
        scenario: 'The sun is setting. The farmer must secure the animals before dark.',
        safetyReminder: 'Do not go outside alone at night to chase wild animals.',
        clues: [
          {
            id: 'open_gate',
            fx: 0.3,
            fy: 0.7,
            icon: '🚪',
            label: 'Open kraal gate',
            detail: 'The kraal gate is open at dusk.',
          },
          {
            id: 'calves_outside',
            fx: 0.62,
            fy: 0.7,
            icon: '🐄',
            label: 'Calves outside',
            detail: 'Young calves are still outside the kraal. They are the most at risk.',
          },
          {
            id: 'lit_house',
            fx: 0.84,
            fy: 0.48,
            icon: '🏠',
            label: 'Lit house',
            detail: 'A light at the house helps people stay safe and see the yard.',
            optional: true,
          },
        ],
        requiredClueIds: ['open_gate', 'calves_outside'],
        responsePrompt: 'What is the safest plan for the night?',
        options: [
          {
            id: 'a',
            text: 'Move the calves into a secure kraal before sunset and keep a safe, well-lit yard. Do not go out to chase animals.',
            correct: true,
            feedback: 'Correct. Secure animals early and keep people safely indoors at night.',
          },
          {
            id: 'b',
            text: 'Leave the calves outside and stay alone outside at night.',
            correct: false,
            feedback: 'That puts both the calves and the person at risk.',
          },
          {
            id: 'c',
            text: 'Sleep outside next to the herd.',
            correct: false,
            feedback: 'Never put yourself between a predator and livestock. Stay safe inside.',
          },
        ],
        activity: {
          kind: 'pull',
          title: 'Secure the kraal before sunset',
          prompt: 'Tap the open gate to close it, and tap each calf to bring it inside.',
          targets: [
            { id: 'n1', fx: 0.16, fy: 0.86, icon: '🚪', label: 'Open kraal gate' },
            { id: 'n2', fx: 0.44, fy: 0.88, icon: '🐄', label: 'Calf outside' },
            { id: 'n3', fx: 0.72, fy: 0.86, icon: '🐄', label: 'Calf outside' },
          ],
          doneText: 'Gate closed and calves safe inside before dark.',
        },
        takeaway: 'Close the kraal before sunset, keep young animals inside and stay safe indoors at night.',
        conceptIds: ['night_security'],
      },
      {
        levelId: 'predators_04',
        chapterId: 'predators',
        hazardId: 'predators',
        title: 'Safer Grazing',
        region: 'woodland',
        environment: 'grazing',
        hazardLabel: 'Grazing practice',
        scenario: 'The herd is grazing on the open woodland pasture near thick bush. Check the grazing plan.',
        safetyReminder: 'Graze in daylight. Keep the herd together.',
        clues: [
          {
            id: 'thick_bush',
            fx: 0.82,
            fy: 0.36,
            icon: '🌳',
            label: 'Grazing near thick bush',
            detail: 'The cattle graze very close to thick bush where predators can hide.',
          },
          {
            id: 'scattered_herd',
            fx: 0.4,
            fy: 0.72,
            icon: '🐐',
            label: 'Scattered herd',
            detail: 'The herd is spread out and some young animals are alone.',
          },
          {
            id: 'water_point',
            fx: 0.62,
            fy: 0.82,
            icon: '💧',
            label: 'Water near the bush',
            detail: 'The water point is close to the bush edge.',
            optional: true,
          },
        ],
        requiredClueIds: ['thick_bush', 'scattered_herd'],
        responsePrompt: 'Which grazing plan lowers the risk?',
        options: [
          {
            id: 'a',
            text: 'Send a child to watch the bush.',
            correct: false,
            feedback: 'Children must stay away from dangerous wildlife. Never use people as bait or guards.',
          },
          {
            id: 'b',
            text: 'Set snares along the bush edge.',
            correct: false,
            feedback: 'Snares are illegal and cruel. They can also catch livestock and protected animals.',
          },
          {
            id: 'c',
            text: 'Graze the herd together in open areas in daylight and place water points away from thick bush.',
            correct: true,
            feedback: 'Good. A grouped herd in open ground is much safer.',
          },
        ],
        activity: {
          kind: 'pull',
          title: 'Gather the herd in the open',
          prompt: 'Tap each stray animal to bring it back to the herd in the open field.',
          targets: [
            { id: 'gr1', fx: 0.16, fy: 0.86, icon: '🐄', label: 'Stray cow near the bush' },
            { id: 'gr2', fx: 0.4, fy: 0.88, icon: '🐐', label: 'Young goat alone' },
            { id: 'gr3', fx: 0.9, fy: 0.86, icon: '🐄', label: 'Stray calf' },
            {
              id: 'thickbush',
              fx: 0.86,
              fy: 0.62,
              icon: '🌳',
              label: 'Thick bush',
              decoy: true,
              decoyText: 'Do not go near thick bush. Bring the herd to the open field.',
            },
          ],
          doneText: 'Herd together in the open. Keep the water point away from the bush.',
        },
        takeaway: 'Reduce risk: graze the herd together in open areas in daylight and keep water points away from thick bush.',
        conceptIds: ['safe_grazing'],
      },
      {
        levelId: 'predators_05',
        chapterId: 'predators',
        hazardId: 'predators',
        title: 'Sharing the Landscape',
        region: 'woodland',
        environment: 'kraal',
        hazardLabel: 'Predator incident',
        scenario: 'A calf was hurt in the night. All people are safe inside the house.',
        safetyReminder: 'People first. Keep a safe distance from wildlife. Call for expert help.',
        clues: [
          {
            id: 'injured_calf',
            fx: 0.3,
            fy: 0.72,
            icon: '🐄',
            label: 'Injured calf',
            detail: 'A calf is injured near the kraal. People are safe inside the house.',
          },
          {
            id: 'people_safe',
            fx: 0.66,
            fy: 0.56,
            icon: '🏠',
            label: 'People are safe',
            detail: 'Everyone is inside a safe building. No one should go outside to look for the animal.',
          },
          {
            id: 'paw_mark',
            fx: 0.84,
            fy: 0.76,
            icon: '🐾',
            label: 'Paw mark',
            detail: 'A paw mark is on the fence post. The predator may still be nearby.',
            optional: true,
          },
        ],
        requiredClueIds: ['injured_calf', 'people_safe'],
        responsePrompt: 'What should the farmer do next?',
        options: [
          {
            id: 'a',
            text: 'Chase the animal with dogs and spears.',
            correct: false,
            feedback: 'Chasing predators is very dangerous and can cause serious injury.',
          },
          {
            id: 'b',
            text: 'Keep people at a safe distance, secure livestock only if it is safe, call the vet for the calf and report to the wildlife authority.',
            correct: true,
            feedback: 'Correct. Protect people, care for the animal and let qualified experts handle the wildlife.',
          },
          {
            id: 'c',
            text: 'Poison a carcass to kill the predator.',
            correct: false,
            feedback: 'Poison is illegal, cruel and dangerous to people, livestock and other wildlife.',
          },
        ],
        activity: {
          kind: 'pull',
          title: 'Get help for the calf',
          prompt: 'Tap the phone to call the vet for the calf and the wildlife authority. Keep everyone safe inside.',
          targets: [
            { id: 'help1', fx: 0.16, fy: 0.86, icon: '📞', label: 'Call the vet for the calf' },
            { id: 'help2', fx: 0.44, fy: 0.88, icon: '📞', label: 'Report to the wildlife authority' },
            { id: 'help3', fx: 0.72, fy: 0.86, icon: '🏠', label: 'Check everyone is inside' },
          ],
          doneText: 'Help called. People stay safe and experts handle the wildlife.',
        },
        takeaway: 'In a predator incident: keep people safe, secure livestock only if safe, call the vet and report to the wildlife authority.',
        conceptIds: ['predator_incident_response', 'coexistence'],
      },
    ],
  },
];

export const ALL_LEVELS: LevelDef[] = CHAPTERS.flatMap((chapter) => chapter.levels);

export function getLevel(levelId: string): LevelDef {
  const level = ALL_LEVELS.find((l) => l.levelId === levelId);
  if (!level) throw new Error(`Unknown level: ${levelId}`);
  return level;
}

export function getChapter(chapterId: string): ChapterDef {
  const chapter = CHAPTERS.find((c) => c.chapterId === chapterId);
  if (!chapter) throw new Error(`Unknown chapter: ${chapterId}`);
  return chapter;
}

export function getChapterForLevel(levelId: string): ChapterDef {
  return getChapter(getLevel(levelId).chapterId);
}

export function getCampaignIndex(levelId: string): number {
  return ALL_LEVELS.findIndex((l) => l.levelId === levelId);
}

export function isLevelCompleted(levelId: string): boolean {
  return Boolean(getSave().completedLevels[levelId]);
}

export function isLevelUnlocked(levelId: string): boolean {
  const index = getCampaignIndex(levelId);
  if (index <= 0) return true;
  return isLevelCompleted(ALL_LEVELS[index - 1].levelId);
}

/** The next level to play in the campaign, or null when all are complete. */
export function getNextLevel(): LevelDef | null {
  return ALL_LEVELS.find((l) => !isLevelCompleted(l.levelId)) ?? null;
}

export function getCompletedCount(): number {
  return ALL_LEVELS.filter((l) => isLevelCompleted(l.levelId)).length;
}

/**
 * Checkpoint group that must run after the current set of completed levels.
 * Levels 5, 10 and 15 map to the three chapter blocks.
 */
export function getPendingCheckpointGroup(): string | null {
  const save = getSave();
  const count = ALL_LEVELS.filter((l) => save.completedLevels[l.levelId]).length;
  if (count === 0 || count % 5 !== 0) return null;
  const blockIndex = count / 5 - 1;
  const chapter = CHAPTERS[blockIndex];
  if (!chapter) return null;
  const record = save.checkpoints[chapter.checkpointGroupId];
  if (record?.completed) return null;
  return chapter.checkpointGroupId;
}

export function getGroupLabel(groupId: string): string {
  const chapter = CHAPTERS.find((c) => c.checkpointGroupId === groupId);
  return chapter ? chapter.groupLabel : 'Review';
}

export function getChapterForGroup(groupId: string): ChapterDef | null {
  return CHAPTERS.find((c) => c.checkpointGroupId === groupId) ?? null;
}
