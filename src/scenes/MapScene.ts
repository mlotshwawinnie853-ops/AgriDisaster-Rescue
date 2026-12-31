import Phaser from 'phaser';
import { addBackground, setupViewport, W, getPalette, makeText, makePanel, makeHeader, toast, fs } from '../core/ui';
import { audio } from '../core/audio';
import { getSave, getSettings } from '../core/state';
import { CHAPTERS, getLevel, isLevelCompleted, isLevelUnlocked } from '../content/levels';

export class MapScene extends Phaser.Scene {
  constructor() {
    super('Map');
  }

  create(): void {
    addBackground(this);
    setupViewport(this);
    const pal = getPalette();
    const save = getSave();

    makeHeader(this, 'Campaign Map', {
      onBack: () => this.scene.start('Home'),
      rightText: `⭐ ${save.resiliencePoints}`,
    });

    makeText(this, W / 2, 106, 'Pick a mission. Fictional regions only.', fs(18), pal.textMuted);

    CHAPTERS.forEach((chapter, ci) => {
      const cy = 262 + ci * 340;
      makePanel(this, W / 2, cy, 650, 320, pal.panel, pal.panelBorder);

      makeText(this, 62, cy - 122, `${chapter.icon} ${chapter.title}`, fs(24), pal.accent, {
        bold: true,
        align: 'left',
        originX: 0,
        originY: 0.5,
        wrap: 360,
      });
      makeText(this, 686, cy - 122, chapter.hazardLabel, fs(15), pal.textMuted, {
        align: 'right',
        originX: 1,
        originY: 0.5,
        wrap: 250,
      });
      makeText(this, 62, cy - 90, chapter.regionName, fs(16), pal.textMuted, {
        align: 'left',
        originX: 0,
        originY: 0.5,
      });

      let chapterDone = 0;
      chapter.levels.forEach((level, li) => {
        const x = 126 + li * 124;
        const y = cy - 22;
        const completed = isLevelCompleted(level.levelId);
        const unlocked = isLevelUnlocked(level.levelId);
        const record = save.completedLevels[level.levelId];
        if (completed) chapterDone += 1;

        const fill = completed ? 0x2e7d32 : unlocked ? 0xffb300 : 0xb0b7ad;
        const border = completed ? 0x17411a : unlocked ? 0x8a5200 : 0x7d857b;
        const circle = this.add.circle(x, y, 36, fill, 1).setStrokeStyle(4, border);
        circle.setInteractive({ useHandCursor: true });
        circle.on('pointerdown', () => {
          audio.play('tap');
          if (!unlocked) {
            toast(this, 'Complete the previous level to unlock this mission.', 1215);
            return;
          }
          this.scene.start('Briefing', { levelId: level.levelId, mode: 'campaign' });
        });

        if (unlocked && !completed && !getSettings().reducedMotion) {
          const ring = this.add.circle(x, y, 42, 0x000000, 0).setStrokeStyle(3, 0xffb300, 0.9);
          this.tweens.add({
            targets: ring,
            scale: { from: 1, to: 1.18 },
            alpha: { from: 0.9, to: 0 },
            duration: 1400,
            repeat: -1,
          });
        }

        makeText(this, x, y, completed ? '✓' : unlocked ? `${li + 1}` : '🔒', 26, completed || !unlocked ? '#ffffff' : '#1f2d1f', {
          bold: true,
        });

        makeText(this, x, y + 50, level.title, fs(13), pal.text, {
          align: 'center',
          originX: 0.5,
          originY: 0.5,
          wrap: 118,
        });
        makeText(this, x, y + 84, record ? '★'.repeat(record.stars) + '☆'.repeat(3 - record.stars) : '', 16, '#e08a00', {
          bold: true,
        });
      });

      const status = chapterDone === 5 ? '✅ Chapter complete' : `${chapterDone} of 5 complete`;
      makeText(this, W / 2, cy + 118, status, fs(18), chapterDone === 5 ? pal.accent : pal.textMuted, { bold: true });
    });

    makeText(this, W / 2, 1252, 'Regions are fictional. No real place is shown as having a disaster.', fs(14), pal.textMuted, {
      wrap: 640,
    });
  }
}
