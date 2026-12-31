import Phaser from 'phaser';
import { addBackground, setupViewport, W, getPalette, makeText, makePanel, makeHeader, fs } from '../core/ui';
import { getSave } from '../core/state';
import { BADGES, RESTORATION_ITEMS } from '../content/badges';
import { KNOWLEDGE_ENTRIES } from '../content/knowledge';

export class RewardsScene extends Phaser.Scene {
  constructor() {
    super('Rewards');
  }

  create(): void {
    addBackground(this);
    setupViewport(this);
    const pal = getPalette();
    const save = getSave();

    makeHeader(this, 'Farm & Rewards', { onBack: () => this.scene.start('Home') });

    // Points card.
    makePanel(this, W / 2, 168, 650, 108, pal.panel, pal.panelBorder);
    makeText(this, W / 2, 142, `⭐ ${save.resiliencePoints} resilience points`, fs(26), pal.accent, { bold: true });
    const nextItem = RESTORATION_ITEMS.find((item) => save.resiliencePoints < item.cost);
    makeText(
      this,
      W / 2,
      186,
      nextItem
        ? `Next farm unlock: ${nextItem.name} at ${nextItem.cost} points`
        : 'All farm restoration unlocks are earned. Great work!',
      fs(18),
      pal.textMuted,
      { wrap: 600 },
    );

    // Restoration.
    makePanel(this, W / 2, 380, 650, 286, pal.panel, pal.panelBorder);
    makeText(this, 62, 262, '🏡 Farm restoration', fs(23), pal.accent, { bold: true, align: 'left', originX: 0 });
    RESTORATION_ITEMS.forEach((item, i) => {
      const y = 310 + i * 42;
      const earned = save.resiliencePoints >= item.cost;
      makeText(this, 72, y, `${item.icon} ${item.name}`, fs(19), earned ? pal.text : pal.textMuted, {
        align: 'left',
        originX: 0,
      });
      makeText(this, 652, y, earned ? '✅ earned' : `🔒 ${item.cost} pts`, fs(18), earned ? pal.accent : pal.textMuted, {
        align: 'right',
        originX: 1,
        bold: earned,
      });
    });

    // Badges.
    makeText(this, W / 2, 552, '🏅 Badges', fs(23), pal.accent, { bold: true });
    BADGES.forEach((badge, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = col === 0 ? 192 : 528;
      const y = 612 + row * 112;
      const earned = save.badges.includes(badge.id);
      makePanel(this, x, y, 312, 100, earned ? pal.panel : pal.panelAlt, earned ? 0x2e7d32 : pal.panelBorder, 16);
      makeText(this, x - 118, y, badge.icon, 34, earned ? '#1f2d1f' : '#000000').setAlpha(earned ? 1 : 0.35);
      makeText(this, x - 84, y - 22, badge.name, fs(16), earned ? pal.text : pal.textMuted, {
        bold: true,
        align: 'left',
        originX: 0,
        wrap: 214,
      });
      makeText(this, x - 84, y + 20, earned ? badge.description : `Locked: ${badge.description}`, fs(12), pal.textMuted, {
        align: 'left',
        originX: 0,
        wrap: 214,
      });
    });

    // Knowledge stamps.
    makeText(this, W / 2, 932, '📖 Knowledge stamps', fs(23), pal.accent, { bold: true });
    KNOWLEDGE_ENTRIES.forEach((entry, i) => {
      const y = 978 + i * 38;
      const stamped = save.knowledgeStamps.includes(entry.hazardId);
      makeText(this, 70, y, `${entry.icon} ${entry.stampName}`, fs(19), stamped ? pal.text : pal.textMuted, {
        align: 'left',
        originX: 0,
      });
      makeText(this, 652, y, stamped ? '✅ earned' : '🔒 finish chapter', fs(17), stamped ? pal.accent : pal.textMuted, {
        align: 'right',
        originX: 1,
        bold: stamped,
      });
    });

    // Concepts to review.
    if (save.reviewConcepts.length > 0) {
      const concepts = save.reviewConcepts.slice(0, 3).map((c) => c.replace(/_/g, ' ')).join(' • ');
      makeText(this, W / 2, 1120, `Concepts to review: ${concepts}`, fs(16), pal.textMuted, { wrap: 630 });
    } else {
      makeText(this, W / 2, 1120, 'No concepts to review yet.', fs(16), pal.textMuted);
    }

    makeText(
      this,
      W / 2,
      1180,
      'Rewards come from safe choices, learning and recovery — never from unsafe actions.',
      fs(16),
      pal.textMuted,
      { wrap: 620 },
    );
  }
}
