import Phaser from 'phaser';
import { addBackground, setupViewport, W, getPalette, makeText, makeHeader, makePanel, fs } from '../core/ui';
import { audio } from '../core/audio';
import { getSave } from '../core/state';
import { KNOWLEDGE_ENTRIES, getKnowledgeEntry, type HazardEntry } from '../content/knowledge';

interface HubData {
  hazardId?: string;
}

export class KnowledgeHubScene extends Phaser.Scene {
  private holder?: Phaser.GameObjects.Container;

  constructor() {
    super('KnowledgeHub');
  }

  create(data: Partial<HubData>): void {
    addBackground(this);
    setupViewport(this);
    if (data.hazardId && getKnowledgeEntry(data.hazardId)) {
      this.showDetail(data.hazardId);
    } else {
      this.showList();
    }
  }

  private resetHolder(): Phaser.GameObjects.Container {
    this.holder?.destroy();
    const holder = this.add.container(0, 0);
    this.holder = holder;
    return holder;
  }

  private showList(): void {
    const pal = getPalette();
    const holder = this.resetHolder();
    makeHeader(this, 'Knowledge Hub', { onBack: () => this.scene.start('Home') });
    holder.add(
      makeText(this, W / 2, 116, 'Read about each hazard. Finish a chapter to earn its stamp.', fs(19), pal.textMuted, {
        wrap: 620,
      }),
    );

    const save = getSave();
    const positions = [290, 560, 830];
    KNOWLEDGE_ENTRIES.forEach((entry, i) => {
      const cy = positions[i];
      const stamped = save.knowledgeStamps.includes(entry.hazardId);
      const card = this.add.container(0, 0);
      card.add(makePanel(this, W / 2, cy, 640, 230, pal.panel, pal.panelBorder));
      card.add(this.add.circle(104, cy - 56, 36, 0xffffff, 1).setStrokeStyle(3, pal.panelBorder));
      card.add(makeText(this, 104, cy - 56, entry.icon, 36, '#1f2d1f'));
      card.add(
        makeText(this, 158, cy - 74, entry.title, fs(26), pal.accent, {
          bold: true,
          align: 'left',
          originX: 0,
        }),
      );
      card.add(
        makeText(this, 158, cy - 40, entry.category, fs(16), pal.textMuted, {
          align: 'left',
          originX: 0,
        }),
      );
      card.add(
        makeText(this, W / 2, cy + 22, entry.what, fs(18), pal.text, { wrap: 576 }),
      );
      card.add(
        makeText(
          this,
          W / 2,
          cy + 84,
          stamped ? `✅ Stamp earned: ${entry.stampName}` : `🔒 Stamp locked — finish the chapter`,
          fs(17),
          stamped ? pal.accent : pal.textMuted,
          { bold: true },
        ),
      );
      const hit = this.add.rectangle(W / 2, cy, 640, 230, 0x000000, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        audio.play('tap');
        this.showDetail(entry.hazardId);
      });
      card.add(hit);
      holder.add(card);
    });

    holder.add(
      makeText(
        this,
        W / 2,
        1000,
        'These entries are educational and do not replace emergency services or professional advice.',
        fs(16),
        pal.textMuted,
        { wrap: 600 },
      ),
    );
    holder.add(
      makeText(this, W / 2, 1070, '⚠️ Content status:', fs(17), pal.text, { bold: true, align: 'left', originX: 0.5 - 0.5 }),
    );
    holder.add(
      makeText(
        this,
        W / 2,
        1108,
        'All entries are waiting for review by qualified local experts before public release.',
        fs(16),
        pal.textMuted,
        { wrap: 600 },
      ),
    );
  }

  private showDetail(hazardId: string): void {
    const entry = getKnowledgeEntry(hazardId);
    if (!entry) {
      this.showList();
      return;
    }
    const pal = getPalette();
    const holder = this.resetHolder();

    makeHeader(this, entry.title, { onBack: () => this.showList() });

    const save = getSave();
    const stamped = save.knowledgeStamps.includes(entry.hazardId);

    // Header row with icon and category.
    const icon = this.add.circle(92, 148, 38, 0xffffff, 1).setStrokeStyle(3, pal.panelBorder);
    holder.add(icon);
    holder.add(makeText(this, 92, 148, entry.icon, 38, '#1f2d1f'));
    holder.add(
      makeText(this, 148, 140, entry.category, fs(18), pal.textMuted, {
        align: 'left',
        originX: 0,
      }),
    );
    holder.add(
      makeText(this, 148, 168, stamped ? '✅ Stamp earned' : '🔒 Stamp locked', fs(17), stamped ? pal.accent : pal.textMuted, {
        bold: true,
        align: 'left',
        originX: 0,
      }),
    );

    let y = 208;
    const addSection = (title: string, lines: string[], bullet = false) => {
      const heading = makeText(this, 56, y, title, fs(19), pal.accent, { bold: true, align: 'left', originX: 0 });
      heading.setOrigin(0, 0);
      holder.add(heading);
      y += heading.height + 4;
      const body = makeText(
        this,
        56,
        y,
        lines.map((line) => (bullet ? `• ${line}` : line)).join('\n'),
        fs(16),
        pal.text,
        { align: 'left', originX: 0, wrap: 610, lineSpacing: 3 },
      );
      body.setOrigin(0, 0);
      holder.add(body);
      y += body.height + 14;
    };

    addSection('What it is', [entry.what]);
    addSection('Warning signs', entry.warningSigns, true);
    addSection('Possible farm impacts', entry.impacts, true);
    addSection('Prevention', entry.prevention, true);
    addSection('Safe response', entry.safeResponse, true);
    addSection('Recovery', entry.recovery, true);
    addSection('When to seek help', [entry.seekHelp]);
    addSection('Source and review', [
      `Source: ${entry.source}`,
      `Reviewer: ${entry.reviewer}`,
      `Review date: ${entry.reviewDate}`,
    ]);
  }
}
