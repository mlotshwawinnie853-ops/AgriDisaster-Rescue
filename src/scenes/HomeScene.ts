import Phaser from 'phaser';
import { addBackground, setupViewport, W, H, getPalette, makeText, makeButton, makePanel, fs } from '../core/ui';
import { getSave } from '../core/state';
import { ALL_LEVELS, getNextLevel, getCompletedCount } from '../content/levels';
import { getBadge } from '../content/badges';

const TIPS = [
  'Check your kraal every evening before sunset.',
  'Fix leaking taps before the dry season starts.',
  'Scout your crops every week and record what you see.',
  'Never chase, poison or trap wild animals.',
  'Report unusual pests or locusts to the extension officer early.',
  'Clean water in shade protects livestock in a heatwave.',
];

export class HomeScene extends Phaser.Scene {
  constructor() {
    super('Home');
  }

  create(): void {
    addBackground(this);
    setupViewport(this);
    const pal = getPalette();
    const save = getSave();

    const ground = this.add.graphics();
    ground.fillStyle(0x8fbf6a, 0.35);
    ground.fillEllipse(W / 2, H + 30, 1200, 320);
    ground.fillStyle(0x6fa34d, 0.25);
    ground.fillEllipse(W / 2, H + 60, 900, 240);

    makeText(this, W / 2, 78, '🌾', 92, '#ffffff');
    makeText(this, W / 2, 166, 'AgriDisaster Rescue', fs(46), pal.accent, { bold: true, wrap: 680 });
    makeText(this, W / 2, 220, 'Protect crops, livestock and people.', fs(22), pal.textMuted);

    // Progress card.
    makePanel(this, W / 2, 306, 620, 122, pal.panel, pal.panelBorder);
    const count = getCompletedCount();
    makeText(this, 82, 276, `${count} of ${ALL_LEVELS.length} levels complete`, fs(21), pal.text, {
      bold: true,
      originX: 0,
    });
    makeText(this, W - 82, 276, `⭐ ${save.resiliencePoints} pts`, fs(21), pal.text, {
      bold: true,
      originX: 1,
    });
    const barW = 556;
    const bar = this.add.graphics();
    bar.fillStyle(0x000000, 0.12);
    bar.fillRoundedRect(82, 312, barW, 24, 12);
    const fillW = Math.max(24, Math.round((barW * count) / ALL_LEVELS.length));
    bar.fillStyle(0x2e7d32, 1);
    bar.fillRoundedRect(82, 312, fillW, 24, 12);

    // Continue.
    const next = getNextLevel();
    makeButton(
      this,
      W / 2,
      425,
      next ? `Continue: ${next.title}` : 'All levels complete — replay a mission',
      () => {
        if (next) this.scene.start('Briefing', { levelId: next.levelId, mode: 'campaign' });
        else this.scene.start('Map');
      },
      { w: 570, h: 88, style: 'primary', size: 26 },
    );

    // Featured drill.
    const drillLevel = [...ALL_LEVELS].reverse().find((l) => save.completedLevels[l.levelId]) ?? ALL_LEVELS[0];
    makePanel(this, W / 2, 555, 620, 136, pal.panelAlt, pal.panelBorder);
    makeText(this, 84, 520, 'FEATURED DRILL', fs(16), pal.textMuted, {
      bold: true,
      align: 'left',
      originX: 0,
    });
    makeText(this, 84, 562, drillLevel.title, fs(24), pal.text, {
      bold: true,
      align: 'left',
      originX: 0,
      originY: 0.5,
      wrap: 340,
    });
    makeButton(
      this,
      555,
      558,
      'Play drill',
      () => this.scene.start('Briefing', { levelId: drillLevel.levelId, mode: 'drill' }),
      { w: 190, h: 68, style: 'amber', size: 22 },
    );

    // Latest achievement.
    const lastBadge = save.badges.length > 0 ? getBadge(save.badges[save.badges.length - 1]) : null;
    makeText(
      this,
      W / 2,
      668,
      lastBadge ? `🏅 Latest badge: ${lastBadge.name}` : '🏅 Complete a chapter to earn your first badge.',
      fs(20),
      pal.text,
      { wrap: 620 },
    );

    // Quick menu.
    makeButton(this, 192, 750, '🗺️ Campaign Map', () => this.scene.start('Map'), {
      w: 306,
      h: 86,
      style: 'secondary',
      size: 23,
    });
    makeButton(this, 528, 750, '🎯 Disaster Drills', () => this.scene.start('Drills'), {
      w: 306,
      h: 86,
      style: 'secondary',
      size: 23,
    });
    makeButton(this, 192, 852, '📖 Knowledge Hub', () => this.scene.start('KnowledgeHub', {}), {
      w: 306,
      h: 86,
      style: 'secondary',
      size: 23,
    });
    makeButton(this, 528, 852, '🏡 Farm & Rewards', () => this.scene.start('Rewards'), {
      w: 306,
      h: 86,
      style: 'secondary',
      size: 23,
    });
    makeButton(this, W / 2, 954, '⚙️ Settings', () => this.scene.start('Settings'), {
      w: 642,
      h: 78,
      style: 'secondary',
      size: 23,
    });

    // Rotating preparedness tip.
    const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
    makeText(this, W / 2, 1046, `Preparedness tip: ${tip}`, fs(19), pal.textMuted, { wrap: 600 });
  }
}
