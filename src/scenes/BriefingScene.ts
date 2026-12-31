import Phaser from 'phaser';
import { addBackground, W, getPalette, makeText, makePanel, makeButton, makeHeader, fs } from '../core/ui';
import { getLevel, isLevelUnlocked, type LevelDef } from '../content/levels';

interface BriefingData {
  levelId: string;
  mode: 'campaign' | 'drill';
}

export class BriefingScene extends Phaser.Scene {
  private level!: LevelDef;
  private mode: 'campaign' | 'drill' = 'campaign';

  constructor() {
    super('Briefing');
  }

  init(data: Partial<BriefingData>): void {
    this.mode = data.mode === 'drill' ? 'drill' : 'campaign';
    this.level = getLevel(data.levelId ?? 'drought_01');
  }

  create(): void {
    addBackground(this);
    const pal = getPalette();
    const level = this.level;
    const backTarget = this.mode === 'campaign' ? 'Map' : 'Drills';
    makeHeader(this, this.mode === 'drill' ? 'Disaster Drill' : 'Mission Briefing', {
      onBack: () => this.scene.start(backTarget),
    });

    makeText(this, W / 2, 126, level.hazardLabel, fs(18), pal.textMuted, { bold: true, wrap: 640 });

    // Title block.
    const chapterIcon = level.hazardId === 'drought' ? '☀️' : level.hazardId === 'pests' ? '🐛' : '🐾';
    this.add.circle(88, 205, 44, 0xffffff, 1).setStrokeStyle(4, pal.panelBorder);
    makeText(this, 88, 205, chapterIcon, 44, '#ffffff');
    makeText(this, 152, 205, level.title, fs(32), pal.accent, {
      bold: true,
      align: 'left',
      originX: 0,
      originY: 0.5,
      wrap: 500,
    });

    // Scenario.
    makePanel(this, W / 2, 370, 640, 170, pal.panel, pal.panelBorder);
    makeText(this, 80, 310, 'SCENARIO', fs(16), pal.textMuted, { bold: true, align: 'left', originX: 0 });
    makeText(this, W / 2, 390, level.scenario, fs(23), pal.text, { wrap: 580 });

    // Objective.
    makePanel(this, W / 2, 548, 640, 150, pal.panel, pal.panelBorder);
    makeText(this, 80, 494, 'YOUR OBJECTIVE', fs(16), pal.textMuted, { bold: true, align: 'left', originX: 0 });
    makeText(
      this,
      W / 2,
      566,
      'Inspect the clues in the farm scene, then choose the safest response.',
      fs(22),
      pal.text,
      { wrap: 580 },
    );

    // Safety reminder.
    makePanel(this, W / 2, 716, 640, 140, 0xfff4d6, 0xe08a00);
    makeText(this, 80, 666, '⚠️ SAFETY REMINDER', fs(16), '#8a5200', { bold: true, align: 'left', originX: 0 });
    makeText(this, W / 2, 728, level.safetyReminder, fs(21), '#4a3200', { wrap: 580 });

    // Mission facts.
    makeText(
      this,
      W / 2,
      840,
      `🔍 ${level.clues.length} clues to inspect   •   🎯 ${level.options.length} response choices`,
      fs(20),
      pal.text,
      { bold: true },
    );
    makeText(
      this,
      W / 2,
      900,
      'Stars: 1 for finishing, +1 for a safe first choice, +1 for finding every clue.',
      fs(18),
      pal.textMuted,
      { wrap: 600 },
    );
    makeText(this, W / 2, 1000, 'Learning focus:', fs(18), pal.textMuted, { bold: true });
    makeText(this, W / 2, 1044, level.conceptIds.map((c) => c.replace(/_/g, ' ')).join(' • '), fs(18), pal.text, {
      wrap: 600,
    });

    if (this.mode === 'drill' || isLevelUnlocked(level.levelId)) {
      makeButton(
        this,
        W / 2,
        1180,
        'Start mission',
        () => this.scene.start('Gameplay', { levelId: level.levelId, mode: this.mode }),
        { w: 480, h: 92, style: 'primary', size: 30 },
      );
    } else {
      makeText(this, W / 2, 1180, 'This mission is locked.', fs(22), pal.textMuted);
    }

    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.mode === 'drill' || isLevelUnlocked(level.levelId)) {
        this.scene.start('Gameplay', { levelId: level.levelId, mode: this.mode });
      }
    });
  }
}
