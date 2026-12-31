import Phaser from 'phaser';
import {
  addBackground,
  W,
  H,
  getPalette,
  makeText,
  makeButton,
  makePanel,
  fs,
} from '../core/ui';
import { audio } from '../core/audio';
import { getSave, getSettings, persist } from '../core/state';
import { drawFarmScene } from '../core/sceneArt';
import { evaluateBadges } from '../content/badges';
import { getLevel, getPendingCheckpointGroup, type Clue, type LevelDef, type ResponseOption } from '../content/levels';

interface GameplayData {
  levelId?: string;
  mode?: 'campaign' | 'drill';
}

const SCENE_X = 20;
const SCENE_Y = 158;
const SCENE_W = 680;
const SCENE_H = 500;

interface Hotspot {
  clue: Clue;
  circle: Phaser.GameObjects.Arc;
  icon: Phaser.GameObjects.Text;
  ring?: Phaser.GameObjects.Arc;
}

export class GameplayScene extends Phaser.Scene {
  private level!: LevelDef;
  private mode: 'campaign' | 'drill' = 'campaign';
  private found = new Set<string>();
  private firstTry = true;
  private disabledOptions = new Set<string>();
  private hotspots: Hotspot[] = [];
  private statusText!: Phaser.GameObjects.Text;
  private bottomHolder?: Phaser.GameObjects.Container;
  private optionHolder?: Phaser.GameObjects.Container;
  private feedbackHolder?: Phaser.GameObjects.Container;
  private pauseHolder?: Phaser.GameObjects.Container;
  private modalHolder?: Phaser.GameObjects.Container;
  private optionsVisible = false;

  constructor() {
    super('Gameplay');
  }

  init(data: Partial<GameplayData>): void {
    this.level = getLevel(data.levelId ?? 'drought_01');
    this.mode = data.mode === 'drill' ? 'drill' : 'campaign';
    this.found = new Set();
    this.firstTry = true;
    this.disabledOptions = new Set();
    this.hotspots = [];
    this.bottomHolder = undefined;
    this.optionHolder = undefined;
    this.feedbackHolder = undefined;
    this.pauseHolder = undefined;
    this.modalHolder = undefined;
    this.optionsVisible = false;
  }

  create(): void {
    addBackground(this);
    const pal = getPalette();
    const level = this.level;

    makeButton(this, 74, 62, 'Pause', () => this.showPause(), { w: 112, h: 54, style: 'secondary', size: 20 });
    makeText(this, 140, 46, level.title, fs(28), pal.accent, {
      bold: true,
      align: 'left',
      originX: 0,
      wrap: 560,
    });
    makeText(this, 140, 82, `${this.mode === 'drill' ? 'Practice drill • ' : ''}${level.hazardLabel}`, fs(16), pal.textMuted, {
      align: 'left',
      originX: 0,
    });
    this.statusText = makeText(this, W / 2, 118, '', fs(19), pal.text, { bold: true });

    drawFarmScene(this, SCENE_X, SCENE_Y, SCENE_W, SCENE_H, level.region);

    level.clues.forEach((clue, index) => {
      const px = SCENE_X + clue.fx * SCENE_W;
      const py = SCENE_Y + clue.fy * SCENE_H;

      let ring: Phaser.GameObjects.Arc | undefined;
      if (!clue.optional && !getSettings().reducedMotion) {
        ring = this.add.circle(px, py, 34, 0x000000, 0).setStrokeStyle(4, 0xffb300, 0.9);
        this.tweens.add({
          targets: ring,
          scale: { from: 1, to: 1.28 },
          alpha: { from: 0.9, to: 0 },
          duration: 1500,
          repeat: -1,
        });
      }

      const circle = this.add.circle(px, py, 28, 0xffb300, 0.95).setStrokeStyle(3, 0xffffff, 1);
      const icon = makeText(this, px, py, clue.icon, 28, '#1f2d1f');
      circle.setInteractive({ useHandCursor: true });
      circle.on('pointerdown', () => {
        audio.play('tap');
        this.inspectClue(clue);
      });

      const key = index + 1;
      if (key <= 9) {
        this.input.keyboard?.on(`keydown-${['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'][key]}`, () => {
          this.inspectClue(clue);
        });
      }

      this.hotspots.push({ clue, circle, icon, ring });
    });

    this.updateStatus();
    this.buildInstructionPanel();

    const optionKeys = ['A', 'B', 'C', 'D'];
    optionKeys.forEach((letter, i) => {
      this.input.keyboard?.on(`keydown-${letter}`, () => {
        if (!this.optionsVisible || !this.optionHolder || !this.optionHolder.visible) return;
        const option = this.level.options[i];
        if (option && !this.disabledOptions.has(option.id)) this.chooseOption(option);
      });
    });
  }

  private updateStatus(): void {
    const level = this.level;
    const required = level.clues.filter((c) => !c.optional);
    const optional = level.clues.filter((c) => c.optional);
    const mainFound = required.filter((c) => this.found.has(c.id)).length;
    const bonusFound = optional.filter((c) => this.found.has(c.id)).length;
    const bonusPart = optional.length > 0 ? `  •  Bonus clues ${bonusFound}/${optional.length}` : '';
    this.statusText.setText(`🔍 Clues found ${mainFound}/${required.length}${bonusPart}`);
  }

  private buildInstructionPanel(): void {
    this.bottomHolder?.destroy();
    const pal = getPalette();
    const holder = this.add.container(0, 0);
    this.bottomHolder = holder;

    holder.add(makePanel(this, W / 2, 950, 660, 540, pal.panel, pal.panelBorder));
    holder.add(
      makeText(this, W / 2, 722, 'Inspect the farm', fs(26), pal.accent, { bold: true }),
    );
    holder.add(
      makeText(
        this,
        W / 2,
        800,
        'Tap the glowing marks in the farm scene. Find all the main clues to unlock the response choices.',
        fs(21),
        pal.text,
        { wrap: 580 },
      ),
    );

    let listY = 900;
    for (const clue of this.level.clues) {
      if (!this.found.has(clue.id)) continue;
      holder.add(
        makeText(this, 74, listY, `${clue.icon} ${clue.label}`, fs(20), pal.text, {
          align: 'left',
          originX: 0,
          wrap: 560,
        }),
      );
      listY += 46;
      if (listY > 1170) break;
    }

    if (this.found.size === 0) {
      holder.add(
        makeText(this, W / 2, 960, '💡 Also look for bonus clues to earn a third star.', fs(19), pal.textMuted, {
          wrap: 560,
        }),
      );
    }
  }

  private inspectClue(clue: Clue): void {
    if (this.found.has(clue.id) || this.modalHolder) return;
    this.found.add(clue.id);
    audio.play('clue');

    const spot = this.hotspots.find((h) => h.clue.id === clue.id);
    if (spot) {
      spot.icon.setText('✓');
      spot.icon.setColor('#ffffff');
      spot.circle.setFillStyle(0x2e7d32, 1);
      if (spot.ring) {
        this.tweens.killTweensOf(spot.ring);
        spot.ring.destroy();
      }
    }
    this.updateStatus();
    this.showClueModal(clue);
  }

  private showClueModal(clue: Clue): void {
    const pal = getPalette();
    const holder = this.add.container(0, 0).setDepth(500);
    this.modalHolder = holder;

    const overlay = this.add.rectangle(W / 2, H / 2, W, H, pal.overlay, 0.55).setInteractive();
    holder.add(overlay);
    holder.add(makePanel(this, W / 2, 620, 600, 430, pal.panel, pal.panelBorder));
    holder.add(makeText(this, W / 2, 470, clue.icon, 64, '#1f2d2f'));
    holder.add(
      makeText(this, W / 2, 552, clue.label, fs(28), pal.accent, { bold: true, wrap: 540 }),
    );
    holder.add(
      makeText(this, W / 2, 652, clue.detail, fs(22), pal.text, { wrap: 530 }),
    );

    const close = () => {
      holder.destroy();
      this.modalHolder = undefined;
      this.afterClueClosed();
    };
    holder.add(makeButton(this, W / 2, 776, 'Got it', close, { w: 260, h: 68, style: 'primary', size: 24 }));
    this.input.keyboard?.once('keydown-ENTER', close);
    this.input.keyboard?.once('keydown-SPACE', close);
  }

  private afterClueClosed(): void {
    this.buildInstructionPanel();
    const required = this.level.clues.filter((c) => !c.optional);
    if (required.every((c) => this.found.has(c.id))) {
      this.showResponse();
    }
  }

  private showResponse(): void {
    const pal = getPalette();
    this.bottomHolder?.destroy();
    this.bottomHolder = undefined;
    this.optionsVisible = true;

    this.optionsHolder().add(
      makeText(this, W / 2, 720, this.level.responsePrompt, fs(25), pal.accent, {
        bold: true,
        wrap: 630,
      }),
    );
    this.rebuildOptions();
  }

  private optionsHolder(): Phaser.GameObjects.Container {
    if (!this.optionHolder) {
      this.optionHolder = this.add.container(0, 0);
    }
    this.optionHolder.setVisible(true);
    this.optionHolder.removeAll(true);
    return this.optionHolder;
  }

  private rebuildOptions(): void {
    const holder = this.optionsHolder();
    const startY = 828;
    const step = 112;
    const letters = ['A', 'B', 'C', 'D'];
    this.level.options.forEach((option, i) => {
      const disabled = this.disabledOptions.has(option.id);
      holder.add(
        makeButton(
          this,
          W / 2,
          startY + i * step,
          `${letters[i]}.  ${option.text}`,
          () => this.chooseOption(option),
          { w: 640, h: 102, style: disabled ? 'disabled' : 'secondary', size: 21 },
        ),
      );
    });
  }

  private chooseOption(option: ResponseOption): void {
    if (!this.optionsVisible || this.feedbackHolder) return;
    if (option.correct) {
      audio.play('correct');
      this.showFeedback(true, option.feedback);
    } else {
      this.firstTry = false;
      this.disabledOptions.add(option.id);
      audio.play('wrong');
      this.showFeedback(false, option.feedback);
    }
  }

  private showFeedback(correct: boolean, message: string): void {
    const pal = getPalette();
    if (this.optionHolder) this.optionHolder.setVisible(false);
    this.feedbackHolder?.destroy();
    const holder = this.add.container(0, 0);
    this.feedbackHolder = holder;

    const border = correct ? 0x2e7d32 : 0xe08a00;
    holder.add(makePanel(this, W / 2, 950, 650, 470, pal.panel, border));
    holder.add(
      makeText(this, W / 2, 762, correct ? '✅ Good choice!' : '🤔 Think again', fs(30), correct ? pal.accent : '#8a5200', {
        bold: true,
      }),
    );
    holder.add(makeText(this, W / 2, 885, message, fs(23), pal.text, { wrap: 560 }));

    if (correct) {
      holder.add(
        makeButton(this, W / 2, 1100, 'Finish mission', () => this.finish(), {
          w: 380,
          h: 82,
          style: 'primary',
          size: 26,
        }),
      );
      this.input.keyboard?.once('keydown-ENTER', () => this.finish());
    } else {
      holder.add(
        makeButton(
          this,
          W / 2,
          1100,
          'Try again',
          () => {
            holder.destroy();
            this.feedbackHolder = undefined;
            this.rebuildOptions();
          },
          { w: 380, h: 82, style: 'amber', size: 26 },
        ),
      );
      this.input.keyboard?.once('keydown-ENTER', () => {
        holder.destroy();
        this.feedbackHolder = undefined;
        this.rebuildOptions();
      });
    }
  }

  private showPause(): void {
    if (this.pauseHolder) return;
    const pal = getPalette();
    const holder = this.add.container(0, 0).setDepth(600);
    this.pauseHolder = holder;
    holder.add(this.add.rectangle(W / 2, H / 2, W, H, pal.overlay, 0.55).setInteractive());
    holder.add(makePanel(this, W / 2, 600, 560, 440, pal.panel, pal.panelBorder));
    holder.add(makeText(this, W / 2, 450, 'Paused', fs(32), pal.accent, { bold: true }));
    holder.add(
      makeText(this, W / 2, 530, 'Your progress in this mission is not saved yet.', fs(20), pal.textMuted, {
        wrap: 480,
      }),
    );
    holder.add(
      makeButton(
        this,
        W / 2,
        630,
        'Keep playing',
        () => {
          holder.destroy();
          this.pauseHolder = undefined;
        },
        { w: 380, h: 76, style: 'primary', size: 24 },
      ),
    );
    holder.add(
      makeButton(
        this,
        W / 2,
        728,
        'Quit mission',
        () => this.scene.start(this.mode === 'campaign' ? 'Map' : 'Drills'),
        { w: 380, h: 76, style: 'secondary', size: 24 },
      ),
    );
  }

  private finish(): void {
    const level = this.level;
    const save = getSave();
    const allClues = level.clues.every((c) => this.found.has(c.id));
    const stars = 1 + (this.firstTry ? 1 : 0) + (allClues ? 1 : 0);
    let awardedPoints = 0;
    let newBadges: string[] = [];
    let replay = false;

    if (this.mode === 'campaign') {
      const prev = save.completedLevels[level.levelId];
      if (!prev) {
        awardedPoints = 50 + (this.firstTry ? 20 : 0) + (allClues ? 10 : 0);
        save.completedLevels[level.levelId] = { stars, points: awardedPoints };
        save.resiliencePoints += awardedPoints;
        if (!save.knowledgeStamps.includes(level.hazardId)) {
          save.knowledgeStamps.push(level.hazardId);
        }
      } else {
        replay = true;
        if (stars > prev.stars) {
          save.completedLevels[level.levelId] = { ...prev, stars };
        }
      }

      const pending = getPendingCheckpointGroup();
      if (pending && !save.checkpoints[pending]?.completed) {
        save.pendingCheckpoint = pending;
      }
      newBadges = evaluateBadges();
      persist();
      if (newBadges.length > 0) audio.play('badge');
    }

    audio.play('complete');
    this.scene.start('Result', {
      levelId: level.levelId,
      mode: this.mode,
      stars,
      points: awardedPoints,
      replay,
      newBadges,
    });
  }
}
