export type QuestionType = 'multiple_choice' | 'true_false' | 'scenario';

export interface QuestionDef {
  questionId: string;
  checkpointGroupId: string;
  sourceLevelIds: string[];
  conceptIds: string[];
  type: QuestionType;
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

const DROUGHT_LEVELS = ['drought_01', 'drought_02', 'drought_03', 'drought_04', 'drought_05'];
const PEST_LEVELS = ['pests_01', 'pests_02', 'pests_03', 'pests_04', 'pests_05'];
const PREDATOR_LEVELS = ['predators_01', 'predators_02', 'predators_03', 'predators_04', 'predators_05'];

export const QUESTIONS: QuestionDef[] = [
  // Chapter 1: drought block (levels 1-5)
  {
    questionId: 'drought_q01',
    checkpointGroupId: 'drought_block0',
    sourceLevelIds: DROUGHT_LEVELS,
    conceptIds: ['water_stress_signs'],
    type: 'multiple_choice',
    prompt: 'Maize leaves curl and the soil is dry at root depth. What is the safest first step?',
    options: [
      { id: 'a', text: 'Wait for rain and do nothing.' },
      { id: 'b', text: 'Check soil moisture and ask the extension officer for advice.' },
      { id: 'c', text: 'Spray a strong pesticide on the field.' },
    ],
    correctOptionId: 'b',
    explanation: 'Curled leaves and dry soil show water stress. Check the soil and get advice early.',
  },
  {
    questionId: 'drought_q02',
    checkpointGroupId: 'drought_block0',
    sourceLevelIds: DROUGHT_LEVELS,
    conceptIds: ['heat_stress'],
    type: 'true_false',
    prompt: 'During a heatwave, livestock should be moved to shade and given clean water.',
    options: [
      { id: 'a', text: 'True' },
      { id: 'b', text: 'False' },
    ],
    correctOptionId: 'a',
    explanation: 'Shade and clean water protect animals from heat stress.',
  },
  {
    questionId: 'drought_q03',
    checkpointGroupId: 'drought_block0',
    sourceLevelIds: DROUGHT_LEVELS,
    conceptIds: ['water_conservation', 'efficient_irrigation'],
    type: 'multiple_choice',
    prompt: 'Which plan saves the most water on a farm during a dry spell?',
    options: [
      { id: 'a', text: 'Water at midday with a wide sprinkler.' },
      { id: 'b', text: 'Leave the soil bare so rain can soak in.' },
      { id: 'c', text: 'Fix leaks, mulch bare soil and irrigate in the cool part of the day.' },
    ],
    correctOptionId: 'c',
    explanation: 'Fixing leaks, mulching and watering when it is cool reduces waste and evaporation.',
  },
  {
    questionId: 'drought_q04',
    checkpointGroupId: 'drought_block0',
    sourceLevelIds: DROUGHT_LEVELS,
    conceptIds: ['drought_recovery'],
    type: 'scenario',
    prompt: 'The rains return after a dry spell. Which recovery plan is best?',
    options: [
      { id: 'a', text: 'Burn crop residues and plant at once.' },
      { id: 'b', text: 'Add compost, protect the soil and choose drought-tolerant crops.' },
      { id: 'c', text: 'Use all the savings on one crop.' },
    ],
    correctOptionId: 'b',
    explanation: 'Compost and soil cover help the soil hold water. Tolerant crops suit the next dry spell.',
  },

  // Chapter 2: pest block (levels 6-10)
  {
    questionId: 'pests_q01',
    checkpointGroupId: 'pests_block1',
    sourceLevelIds: PEST_LEVELS,
    conceptIds: ['pest_scouting_signs'],
    type: 'multiple_choice',
    prompt: 'You see ragged holes on young maize leaves and sawdust-like droppings in the whorl. What should you do?',
    options: [
      { id: 'a', text: 'Spray any chemical in the shed.' },
      { id: 'b', text: 'Ignore the plants until harvest.' },
      { id: 'c', text: 'Scout more plants, take photos and report to the extension officer before choosing a control method.' },
    ],
    correctOptionId: 'c',
    explanation: 'Scouting and reporting help choose a response that fits the pest and is safe.',
  },
  {
    questionId: 'pests_q02',
    checkpointGroupId: 'pests_block1',
    sourceLevelIds: PEST_LEVELS,
    conceptIds: ['locust_reporting'],
    type: 'true_false',
    prompt: 'A group of locust hoppers is seen on the farm. You should report it to the extension officer.',
    options: [
      { id: 'a', text: 'True' },
      { id: 'b', text: 'False' },
    ],
    correctOptionId: 'a',
    explanation: 'Fast reporting helps the whole area respond before the outbreak spreads.',
  },
  {
    questionId: 'pests_q03',
    checkpointGroupId: 'pests_block1',
    sourceLevelIds: PEST_LEVELS,
    conceptIds: ['crop_disease_signs'],
    type: 'scenario',
    prompt: 'Several plants show yellow streaks and grey spots. What is the safest action?',
    options: [
      { id: 'a', text: 'Avoid moving wet plants through the plot and ask the extension officer to identify the disease.' },
      { id: 'b', text: 'Share seed from the sick plants with neighbours.' },
      { id: 'c', text: 'Apply a random mixture from the market.' },
    ],
    correctOptionId: 'a',
    explanation: 'Limit the spread and get the disease identified before you choose a treatment.',
  },
  {
    questionId: 'pests_q04',
    checkpointGroupId: 'pests_block1',
    sourceLevelIds: PEST_LEVELS,
    conceptIds: ['grain_storage_pests', 'integrated_pest_management'],
    type: 'multiple_choice',
    prompt: 'Grain in your store has weevils and some sacks are damp. What is the best response?',
    options: [
      { id: 'a', text: 'Mix old and new grain in the same sacks.' },
      { id: 'b', text: 'Dry and clean the grain, use airtight storage, keep sacks off the floor and report heavy infestation.' },
    ],
    correctOptionId: 'b',
    explanation: 'Dry, airtight storage off the floor keeps grain safe from pests and mould.',
  },

  // Chapter 3: predator block (levels 11-15)
  {
    questionId: 'predators_q01',
    checkpointGroupId: 'predators_block2',
    sourceLevelIds: PREDATOR_LEVELS,
    conceptIds: ['predator_signs'],
    type: 'multiple_choice',
    prompt: 'You find fresh tracks and a bent fence near the kraal at dawn. What is the safe action?',
    options: [
      { id: 'a', text: 'Follow the tracks into the bush.' },
      { id: 'b', text: 'Set poison baits near the kraal.' },
      { id: 'c', text: 'Record the signs from a safe distance and report to the wildlife authority.' },
    ],
    correctOptionId: 'c',
    explanation: 'Never follow or approach wildlife. Observe from a distance and report the signs.',
  },
  {
    questionId: 'predators_q02',
    checkpointGroupId: 'predators_block2',
    sourceLevelIds: PREDATOR_LEVELS,
    conceptIds: ['coexistence', 'secure_enclosures'],
    type: 'true_false',
    prompt: 'Poison baits are a safe way to deal with a predator near livestock.',
    options: [
      { id: 'a', text: 'True' },
      { id: 'b', text: 'False' },
    ],
    correctOptionId: 'b',
    explanation: 'Poison is illegal and dangerous. It can harm people, livestock and other wildlife.',
  },
  {
    questionId: 'predators_q03',
    checkpointGroupId: 'predators_block2',
    sourceLevelIds: PREDATOR_LEVELS,
    conceptIds: ['predator_incident_response'],
    type: 'scenario',
    prompt: 'A calf is injured and all people are safe indoors. What should the farmer do next?',
    options: [
      { id: 'a', text: 'Chase the predator with dogs and spears.' },
      { id: 'b', text: 'Keep people at a safe distance, secure livestock only if safe, call the vet and the wildlife authority.' },
      { id: 'c', text: 'Poison the predator.' },
    ],
    correctOptionId: 'b',
    explanation: 'Protect people first, care for the calf with a vet and let the wildlife authority handle the predator.',
  },
  {
    questionId: 'predators_q04',
    checkpointGroupId: 'predators_block2',
    sourceLevelIds: PREDATOR_LEVELS,
    conceptIds: ['safe_grazing', 'night_security'],
    type: 'multiple_choice',
    prompt: 'Which grazing plan reduces predator risk?',
    options: [
      { id: 'a', text: 'Graze the herd together in open areas in daylight and keep water points away from thick bush.' },
      { id: 'b', text: 'Let young animals graze alone near thick bush.' },
      { id: 'c', text: 'Send a child to watch the bush.' },
    ],
    correctOptionId: 'a',
    explanation: 'A grouped herd in open ground in daylight is harder for a predator to approach.',
  },
];

export function getQuestionsForGroup(groupId: string): QuestionDef[] {
  return QUESTIONS.filter((q) => q.checkpointGroupId === groupId);
}
