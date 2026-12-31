import Phaser from 'phaser';
import { addBackground, setupViewport, W, getPalette, makeText, makeButton, makePanel, fs } from '../core/ui';
import { getSave } from '../core/state';
import { getLevel, type LevelDef } from '../content/levels';
import { getBadge } from '../content/badges';

interface ResultData {
  levelId?: string;
  mode?: 'campaign' | 'drill';
  stars?: number;
  points?: number;
  replay?: boolean;
  newBadges?: string[];
}

export class ResultScene extends Phaser.Scene {
  private level!: LevelDef;
  private mode: 'campaign' | 'drill' = 'campaign';
  private stars = 1;
  private points = 0;
  private replay = false;
  private newBadges: string[] = [];

  constructor() {
    super('Result');
  }

  init(data: Partial<ResultData>): void {
    this.level = getLevel(data.levelId ?? 'drought_01');
    this.mode = data.mode === 'drill' ? 'drill' : 'campaign';
    this.stars = data.stars ?? 1;
    this.points = data.points ?? 0;
    this.replay = Boolean(data.replay);
    this.newBadges = data.newBadges ?? [];
  }

  create(): void {
    addBackground(this);
    setupViewport(this);
    const pal = getPalette();

    makeText(this, W / 2, 112, '🎉', 88, '#ffffff');
    makeText(this, W / 2, 208, 'Mission complete!', fs(40), pal.accent, { bold: true });
    makeText(this, W / 2, 258, this.level.title, fs(23), pal.textMuted, { wrap: 620 });

    // Stars.
    makeText(this, W / 2, 340, '★'.repeat(this.stars) + '☆'.repeat(3 - this.stars), 68, '#e08a00', {
      bold: true,
    });
    makeText(
      this,
      W / 2,
      404,
      this.mode === 'drill'
        ? 'Practice drill complete. No points added.'
        : this.replay
          ? 'Replay complete. Stars updated, no extra points.'
          : `+${this.points} resilience points`,
      fs(23),
      pal.text,
      { bold: true, wrap: 620 },
    );

    // Badges earned.
    let y = 462;
    for (const id of this.newBadges) {
      const badge = getBadge(id);
      if (!badge) continue;
      makeText(this, W / 2, y, `🏅 New badge: ${badge.name}`, fs(21), pal.accent, { bold: true, wrap: 620 });
      y += 38;
    }

    // Takeaway.
    const panelY = Math.max(650, y + 120);
    makePanel(this, W / 2, panelY, 650, 260, pal.panel, pal.panelBorder);
    makeText(this, W / 2, panelY - 84, 'What you learned', fs(22), pal.accent, { bold: true });
    makeText(this, W / 2, panelY + 8, this.level.takeaway, fs(23), pal.text, { wrap: 570 });

    const buttonY = panelY + 215;
    makeButton(
      this,
      W / 2,
      buttonY,
      'Try again',
      () => this.scene.start('Briefing', { levelId: this.level.levelId, mode: this.mode }),
      { w: 480, h: 78, style: 'secondary', size: 24 },
    );
    makeButton(
      this,
      W / 2,
      buttonY + 96,
      'Continue',
      () => {
        if (this.mode === 'campaign') {
          const save = getSave();
          const pending = save.pendingCheckpoint;
          if (pending && !save.checkpoints[pending]?.completed) {
            this.scene.start('Checkpoint', { groupId: pending });
          } else {
            this.scene.start('Map');
          }
        } else {
          this.scene.start('Drills');
        }
      },
      { w: 520, h: 88, style: 'primary', size: 28 },
    );
    makeButton(
      this,
      W / 2,
      buttonY + 190,
      'Learn more in the Knowledge Hub',
      () => this.scene.start('KnowledgeHub', { hazardId: this.level.hazardId }),
      { w: 520, h: 74, style: 'secondary', size: 22 },
    );

    this.input.keyboard?.once('keydown-ENTER', () => {
      if (this.mode === 'campaign') {
        const save = getSave();
        const pending = save.pendingCheckpoint;
        if (pending && !save.checkpoints[pending]?.completed) {
          this.scene.start('Checkpoint', { groupId: pending });
        } else {
          this.scene.start('Map');
        }
      } else {
        this.scene.start('Drills');
      }
    });
  }
}
