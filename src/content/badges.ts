import { CHAPTERS, ALL_LEVELS } from './levels';
import { getSave } from '../core/state';

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export const BADGES: BadgeDef[] = [
  {
    id: 'early_warning',
    name: 'Early Warning Spotter',
    description: 'Finish your first Knowledge Checkpoint.',
    icon: '👁️',
  },
  {
    id: 'water_wise',
    name: 'Water-Wise Farmer',
    description: 'Complete all 5 drought levels.',
    icon: '💧',
  },
  {
    id: 'crop_detective',
    name: 'Crop Health Detective',
    description: 'Complete all 5 pest levels.',
    icon: '🔍',
  },
  {
    id: 'wildlife_champion',
    name: 'Wildlife Coexistence Champion',
    description: 'Complete all 5 predator levels.',
    icon: '🐾',
  },
  {
    id: 'farm_recovery_builder',
    name: 'Farm Recovery Builder',
    description: 'Earn 300 resilience points.',
    icon: '🏡',
  },
  {
    id: 'resilience_expert',
    name: 'Disaster Resilience Expert',
    description: 'Complete all 15 campaign levels.',
    icon: '🏆',
  },
];

export interface RestorationItem {
  id: string;
  name: string;
  icon: string;
  cost: number;
}

export const RESTORATION_ITEMS: RestorationItem[] = [
  { id: 'water_tank', name: 'Repaired water tank', icon: '🛢️', cost: 100 },
  { id: 'kraal', name: 'Stronger kraal and fence', icon: '🚧', cost: 200 },
  { id: 'compost', name: 'Compost and mulch beds', icon: '🍂', cost: 300 },
  { id: 'erosion', name: 'Erosion barriers on the field', icon: '⛰️', cost: 400 },
  { id: 'trees', name: 'New trees and a windbreak', icon: '🌳', cost: 500 },
];

export function getBadge(id: string): BadgeDef | undefined {
  return BADGES.find((b) => b.id === id);
}

export function isBadgeEarned(id: string): boolean {
  return getSave().badges.includes(id);
}

/** Evaluate badge conditions and add any new badges. Returns the new badge ids. */
export function evaluateBadges(): string[] {
  const save = getSave();
  const earned: string[] = [];
  const add = (id: string, condition: boolean) => {
    if (condition && !save.badges.includes(id)) {
      save.badges.push(id);
      earned.push(id);
    }
  };

  const chapterDone = (chapterId: string) =>
    CHAPTERS.find((c) => c.chapterId === chapterId)?.levels.every((l) => save.completedLevels[l.levelId]) ?? false;

  add('early_warning', Object.values(save.checkpoints).some((c) => c.completed));
  add('water_wise', chapterDone('drought'));
  add('crop_detective', chapterDone('pests'));
  add('wildlife_champion', chapterDone('predators'));
  add('farm_recovery_builder', save.resiliencePoints >= 300);
  add('resilience_expert', ALL_LEVELS.every((l) => save.completedLevels[l.levelId]));

  return earned;
}

export function getRestorationCount(points: number): number {
  return RESTORATION_ITEMS.filter((item) => points >= item.cost).length;
}
