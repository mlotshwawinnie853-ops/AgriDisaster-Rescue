import Phaser from 'phaser';
import { addBackground, setupViewport, W, getPalette, makeText, makeButton, makeHeader, fs } from '../core/ui';
import { ALL_LEVELS, isLevelCompleted, isLevelUnlocked } from '../content/levels';

export class DrillsScene extends Phaser.Scene {
  constructor() {
    super('Drills');
  }

  create(): void {
    addBackground(this);
    setupViewport(this);
    const pal = getPalette();
    makeHeader(this, 'Disaster Drills', { onBack: () => this.scene.start('Home') });
    makeText(
      this,
      W / 2,
      112,
      'Short practice scenarios. Replay any unlocked mission. Practice does not add points.',
      fs(18),
      pal.textMuted,
      { wrap: 620 },
    );

    const unlocked = ALL_LEVELS.filter((l) => isLevelUnlocked(l.levelId));
    unlocked.forEach((level, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = col === 0 ? 192 : 528;
      const y = 178 + row * 100;
      const done = isLevelCompleted(level.levelId);
      makeButton(
        this,
        x,
        y,
        `${done ? '✓ ' : '▶ '}${level.title}`,
        () => this.scene.start('Briefing', { levelId: level.levelId, mode: 'drill' }),
        { w: 306, h: 86, style: done ? 'secondary' : 'amber', size: 21 },
      );
    });

    if (unlocked.length === ALL_LEVELS.length) {
      makeText(this, W / 2, 1000, 'All drills are unlocked. Practice any hazard.', fs(20), pal.textMuted, {
        wrap: 600,
      });
    }
  }
}
