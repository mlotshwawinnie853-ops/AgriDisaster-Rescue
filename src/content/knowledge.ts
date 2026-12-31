export interface HazardEntry {
  hazardId: string;
  title: string;
  icon: string;
  category: string;
  stampName: string;
  what: string;
  warningSigns: string[];
  impacts: string[];
  prevention: string[];
  safeResponse: string[];
  recovery: string[];
  seekHelp: string;
  source: string;
  reviewer: string;
  reviewDate: string;
}

export const KNOWLEDGE_ENTRIES: HazardEntry[] = [
  {
    hazardId: 'drought',
    title: 'Drought and Heat',
    icon: '☀️',
    category: 'Weather hazard',
    stampName: 'Drought and Heat',
    what: 'A drought is a long period with too little rain. A heatwave is a period of very hot weather. Both put crops, livestock, water supplies and people under stress.',
    warningSigns: [
      'Maize leaves curl and roll in the middle of the day.',
      'Soil is dry and cracked below the surface.',
      'Dams, troughs and boreholes show low water levels.',
      'Animals gather at empty troughs or breathe fast in the heat.',
    ],
    impacts: [
      'Crops wilt and the harvest drops.',
      'Livestock lose weight and become sick without water.',
      'Bare soil blows or washes away when the rains return.',
    ],
    prevention: [
      'Fix leaks and store water safely before the dry season.',
      'Cover bare soil with mulch or crop residues.',
      'Use drip irrigation and water in the cool part of the day.',
      'Plan water rationing with the vet or extension officer.',
    ],
    safeResponse: [
      'Give animals clean water in shaded places.',
      'Move people and animals out of the hot sun during the hottest hours.',
      'Check on neighbours, children and elderly people.',
      'Ask the extension officer for advice before using any chemical.',
    ],
    recovery: [
      'Add compost and protect the soil from erosion.',
      'Replant with drought-tolerant crops or varieties.',
      'Repair water storage before the next season.',
    ],
    seekHelp: 'Contact your local agricultural extension officer, veterinary officer or disaster management office for local advice.',
    source: 'FAO - Drought preparedness and management guidance; national agricultural extension guidance (Southern Africa).',
    reviewer: 'Pending local expert review before release.',
    reviewDate: '2026-12-31',
  },
  {
    hazardId: 'pests',
    title: 'Crop Pests and Disease',
    icon: '🐛',
    category: 'Biological hazard',
    stampName: 'Crop Pests and Disease',
    what: 'Crop pests are insects or animals that eat or damage crops. Crop diseases are caused by fungi, bacteria or viruses. Locusts are a fast-moving pest that can destroy a harvest in hours.',
    warningSigns: [
      'Ragged holes on leaves and sawdust-like droppings in the whorl.',
      'Groups of young locust hoppers on the ground or adults flying together.',
      'Yellow streaks, grey spots or wilting on otherwise healthy plants.',
      'Dust, weevils or damp sacks in the grain store.',
    ],
    impacts: [
      'Lower yields and less food for the family.',
      'Loss of stored grain after harvest.',
      'Disease can spread to the next season through seed.',
    ],
    prevention: [
      'Scout the plot every week and record what you see.',
      'Report unusual pest numbers to the extension officer.',
      'Store grain dry and clean, in airtight bags or bins, off the floor.',
      'Protect helpful insects and use resistant varieties where available.',
    ],
    safeResponse: [
      'Take photos and ask the extension officer to identify the pest or disease.',
      'Do not spray random chemicals or mixtures.',
      'Do not move wet plants through the plot or share seed from sick plants.',
      'Report locust sightings at once. Never use fire to chase locusts.',
    ],
    recovery: [
      'Remove badly damaged plants and keep records of what happened.',
      'Use clean, healthy seed for replanting.',
      'Review your monitoring plan for the next season.',
    ],
    seekHelp: 'Contact your agricultural extension officer for pest and disease identification and safe control advice.',
    source: 'FAO - Integrated pest management guidance; regional plant health guidance (Southern Africa).',
    reviewer: 'Pending local expert review before release.',
    reviewDate: '2026-12-31',
  },
  {
    hazardId: 'predators',
    title: 'Predators and Wildlife',
    icon: '🐾',
    category: 'Wildlife and livestock hazard',
    stampName: 'Predators and Wildlife',
    what: 'Predators such as hyenas and leopards can attack livestock on farms near woodland. Attacks are a livestock emergency, but wildlife is also part of the landscape. The goal is safe prevention and coexistence, not revenge.',
    warningSigns: [
      'Fresh tracks near the kraal fence.',
      'Bent posts, loose wires or gaps in the enclosure.',
      'Calling sounds from the woodland edge at night.',
      'Injured or missing livestock in the morning.',
    ],
    impacts: [
      'Loss of calves, goats or poultry.',
      'Injured animals that need veterinary care.',
      'Stress and cost for the farming family.',
    ],
    prevention: [
      'Keep a strong, closed kraal and check it every evening.',
      'Move calves and young animals inside before sunset.',
      'Graze the herd together in open areas in daylight.',
      'Keep water points away from thick bush.',
    ],
    safeResponse: [
      'Keep people at a safe distance from the animal.',
      'Observe signs from afar. Never follow or chase wildlife.',
      'Never use poison, snares or illegal traps.',
      'Secure livestock only if it is safe. Stay indoors at night.',
    ],
    recovery: [
      'Call a vet for injured animals.',
      'Repair the kraal and close weak points.',
      'Report the incident to the wildlife authority and work with neighbours.',
    ],
    seekHelp: 'Report wildlife incidents to your local wildlife authority (for example ZimParks in Zimbabwe) and call a veterinary officer for injured livestock.',
    source: 'Southern African wildlife authority guidance on human-wildlife conflict; livestock extension guidance.',
    reviewer: 'Pending local expert review before release.',
    reviewDate: '2026-12-31',
  },
];

export const CONCEPT_LABELS: Record<string, string> = {
  water_stress_signs: 'Recognising water stress in crops',
  livestock_water_needs: 'Clean water for livestock in a drought',
  water_conservation: 'Conserving water on the farm',
  efficient_irrigation: 'Choosing efficient irrigation',
  heat_stress: 'Protecting animals and people in a heatwave',
  drought_recovery: 'Recovering after a drought',
  pest_scouting_signs: 'Scouting for crop pest signs',
  locust_reporting: 'Reporting locust sightings',
  crop_disease_signs: 'Recognising crop disease signs',
  grain_storage_pests: 'Protecting stored grain',
  integrated_pest_management: 'Long-term crop protection',
  predator_signs: 'Recognising predator signs',
  secure_enclosures: 'Repairing weak livestock enclosures',
  night_security: 'Night-time livestock security',
  safe_grazing: 'Safer grazing and watering',
  predator_incident_response: 'Responding to a predator incident',
  coexistence: 'Living safely with wildlife',
};

export function getKnowledgeEntry(hazardId: string): HazardEntry | undefined {
  return KNOWLEDGE_ENTRIES.find((e) => e.hazardId === hazardId);
}

export function conceptLabel(conceptId: string): string {
  return CONCEPT_LABELS[conceptId] ?? conceptId;
}
