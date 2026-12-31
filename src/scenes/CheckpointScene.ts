import Phaser from 'phaser';
import {
  addBackground,
  setupViewport,
  W,
  H,
  getPalette,
  makeText,
  makeButton,
  makePanel,
  makeHeader,
  makeSelectCard,
  fs,
  type SelectCard,
} from '../core/ui';
import { audio } from '../core/audio';
import { getSave, persist, ensureCheckpointRecord, type CheckpointRecord } from '../core/state';
import { getQuestionsForGroup, type QuestionDef } from '../content/questions';
import {
  getChapterForGroup,
  getGroupLabel,
} from '../content/levels';
import { conceptLabel } from '../content/knowledge';
import { evaluateBadges, getBadge } from '../content/badges';

interface CheckpointData {
  groupId?: string;
}

interface Results {
  correct: number;
  total: number;
  reviewConcepts: string[];
}

export class CheckpointScene extends Phaser.Scene {
  private groupId = 'drought_block0';
  private questions: QuestionDef[] = [];
  private record!: CheckpointRecord;
  private currentIndex = 0;
  private selectedId: string | null = null;
  private contentHolder?: Phaser.GameObjects.Container;
  private submitHolder?: Phaser.GameObjects.Container;
  private reviewHolder?: Phaser.GameObjects.Container;
  private cards: SelectCard[] = [];
  private inFeedback = false;
  private inSummary = false;
  private pendingNext?: () => void;
  private lastGain = 0;
  private newBadges: string[] = [];

  constructor() {
    super('Checkpoint');
  }

  init(data: Partial<CheckpointData>): void {
    this.groupId = data.groupId ?? 'drought_block0';
    this.contentHolder = undefined;
    this.submitHolder = undefined;
    this.reviewHolder = undefined;
    this.cards = [];
    this.selectedId = null;
    this.inFeedback = false;
    this.inSummary = false;
    this.pendingNext = undefined;
    this.lastGain = 0;
    this.newBadges = [];
  }

  create(): void {
    addBackground(this);
    setupViewport(this);
    const pal = getPalette();
    this.questions = getQuestionsForGroup(this.groupId);
    this.record = ensureCheckpointRecord(this.groupId, this.questions.length);

    makeText(this, W / 2, 54, 'Knowledge Checkpoint', fs(34), pal.accent, { bold: true });
    makeText(this, W / 2, 106, getGroupLabel(this.groupId), fs(20), '#ffffff', {
      bold: true,
      bg: '#e08a00',
      padding: 12,
    });

    audio.play('checkpoint');

    this.input.keyboard?.on('keydown-A', () => this.pickByIndex(0));
    this.input.keyboard?.on('keydown-B', () => this.pickByIndex(1));
    this.input.keyboard?.on('keydown-C', () => this.pickByIndex(2));
    this.input.keyboard?.on('keydown-D', () => this.pickByIndex(3));
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.inSummary) {
        this.continueToMap();
        return;
      }
      if (this.pendingNext) {
        const next = this.pendingNext;
        this.pendingNext = undefined;
        next();
        return;
      }
      this.submitAnswer();
    });

    const firstUnanswered = this.questions.findIndex((q) => !this.record.answers[q.questionId]);
    if (firstUnanswered === -1) {
      this.enterSummary();
    } else {
      this.currentIndex = firstUnanswered;
      this.showQuestion();
    }
  }

  private clearContent(): void {
    this.contentHolder?.destroy();
    this.submitHolder = undefined;
    this.cards = [];
  }

  private typeLabel(type: QuestionDef['type']): string {
    if (type === 'true_false') return 'True or false';
    if (type === 'scenario') return 'Scenario question';
    return 'Choose one answer';
  }

  private pickByIndex(index: number): void {
    if (this.inFeedback || this.inSummary) return;
    const q = this.questions[this.currentIndex];
    const option = q?.options[index];
    if (!option) return;
    this.selectOption(option.id);
  }

  private selectOption(optionId: string): void {
    this.selectedId = optionId;
    audio.play('select');
    for (const card of this.cards) {
      const id = card.container.getData('optionId') as string;
      card.setSelected(id === optionId, false);
    }
    this.refreshSubmit();
  }

  private refreshSubmit(): void {
    this.submitHolder?.destroy();
    const enabled = this.selectedId !== null;
    const btn = makeButton(
      this,
      W / 2,
      1100,
      'Submit answer',
      () => this.submitAnswer(),
      { w: 420, h: 84, style: enabled ? 'primary' : 'disabled', size: 27 },
    );
    this.submitHolder = btn;
    this.contentHolder?.add(btn);
  }

  private showQuestion(): void {
    this.clearContent();
    this.inFeedback = false;
    this.inSummary = false;
    this.pendingNext = undefined;
    this.selectedId = null;

    const pal = getPalette();
    const q = this.questions[this.currentIndex];
    const chapter = getChapterForGroup(this.groupId);
    const holder = this.add.container(0, 0);
    this.contentHolder = holder;

    holder.add(
      makeText(this, W / 2, 156, `Question ${this.currentIndex + 1} of ${this.questions.length}`, fs(20), pal.textMuted, {
        bold: true,
      }),
    );
    holder.add(this.add.circle(W / 2, 248, 50, 0xffffff, 1).setStrokeStyle(4, pal.panelBorder));
    holder.add(makeText(this, W / 2, 248, chapter?.icon ?? '❓', 50, '#1f2d1f'));
    holder.add(
      makeText(this, W / 2, 328, this.typeLabel(q.type), fs(17), '#4a3200', {
        bold: true,
        bg: '#ffe9b8',
        padding: 10,
      }),
    );
    holder.add(
      makeText(this, W / 2, 424, q.prompt, fs(27), pal.text, { bold: true, wrap: 630 }),
    );

    const letters = ['A', 'B', 'C', 'D'];
    const count = q.options.length;
    const cardH = count <= 2 ? 112 : 100;
    const gap = 16;
    const totalH = count * cardH + (count - 1) * gap;
    const startY = 730 - totalH / 2 + cardH / 2;

    this.cards = [];
    q.options.forEach((option, i) => {
      const y = startY + i * (cardH + gap);
      const card = makeSelectCard(
        this,
        W / 2,
        y,
        630,
        cardH,
        letters[i],
        option.text,
        () => this.selectOption(option.id),
        22,
      );
      card.container.setData('optionId', option.id);
      holder.add(card.container);
      this.cards.push(card);
    });

    this.refreshSubmit();
  }

  private submitAnswer(): void {
    if (this.inFeedback || this.inSummary || this.selectedId === null) return;
    const q = this.questions[this.currentIndex];
    const chosen = this.selectedId;
    this.record.answers[q.questionId] = chosen;
    const correct = chosen === q.correctOptionId;
    if (!correct) this.record.hadMistake = true;
    this.syncRecord();
    persist();

    audio.play(correct ? 'correct' : 'wrong');
    this.pendingNext = () => {
      if (this.currentIndex < this.questions.length - 1) {
        this.currentIndex += 1;
        this.showQuestion();
      } else {
        this.enterSummary();
      }
    };
    this.showFeedback(q, chosen, correct);
  }

  private showFeedback(q: QuestionDef, chosenId: string, correct: boolean): void {
    this.clearContent();
    this.inFeedback = true;
    const pal = getPalette();
    const holder = this.add.container(0, 0);
    this.contentHolder = holder;

    const chosenText = q.options.find((o) => o.id === chosenId)?.text ?? '';
    const correctText = q.options.find((o) => o.id === q.correctOptionId)?.text ?? '';
    const isLast = this.currentIndex === this.questions.length - 1;

    holder.add(
      makeText(this, W / 2, 168, `Question ${this.currentIndex + 1} of ${this.questions.length}`, fs(20), pal.textMuted, {
        bold: true,
      }),
    );
    holder.add(makePanel(this, W / 2, 640, 650, 760, pal.panel, correct ? 0x2e7d32 : 0xe08a00));
    holder.add(
      makeText(this, W / 2, 322, correct ? '✅ Correct!' : '🤔 Not quite', fs(32), correct ? pal.accent : '#8a5200', {
        bold: true,
      }),
    );
    holder.add(makeText(this, W / 2, 392, q.prompt, fs(20), pal.textMuted, { wrap: 580 }));

    let y = 468;
    if (!correct) {
      holder.add(
        makeText(this, W / 2, y, `Your answer: ${chosenText}`, fs(19), '#8a5200', { wrap: 580 }),
      );
      y += 76;
      holder.add(
        makeText(this, W / 2, y, `Correct answer: ${correctText}`, fs(19), pal.accent, {
          bold: true,
          wrap: 580,
        }),
      );
      y += 80;
    }
    holder.add(makeText(this, W / 2, y + 10, q.explanation, fs(22), pal.text, { wrap: 570 }));

    const nextBtn = makeButton(
      this,
      W / 2,
      940,
      isLast ? 'See checkpoint result' : 'Next question',
      () => {
        const next = this.pendingNext;
        this.pendingNext = undefined;
        next?.();
      },
      { w: 460, h: 84, style: correct ? 'primary' : 'amber', size: 25 },
    );
    holder.add(nextBtn);
  }

  private computeResults(): Results {
    let correct = 0;
    const wrongConcepts: string[] = [];
    for (const q of this.questions) {
      const chosen = this.record.answers[q.questionId];
      if (chosen === q.correctOptionId) {
        correct += 1;
      } else {
        for (const c of q.conceptIds) {
          if (!wrongConcepts.includes(c)) wrongConcepts.push(c);
        }
      }
    }
    return { correct, total: this.questions.length, reviewConcepts: wrongConcepts };
  }

  private syncRecord(): void {
    const results = this.computeResults();
    this.record.correctCount = results.correct;
    this.record.total = results.total;
    this.record.reviewConcepts = results.reviewConcepts;
  }

  private enterSummary(): void {
    this.syncRecord();
    const save = getSave();
    const results = this.computeResults();
    const allCorrect = results.correct === results.total;

    if (!this.record.completed) {
      let gained = results.correct * 10 + (allCorrect ? 20 : 0);
      this.record.completed = true;
      this.record.attempts += 1;
      if (this.record.hadMistake && allCorrect && !this.record.reviewBonusGiven) {
        this.record.reviewBonusGiven = true;
        gained += 15;
      }
      save.resiliencePoints += gained;
      this.lastGain = gained;

      const chapter = getChapterForGroup(this.groupId);
      if (chapter && !save.knowledgeStamps.includes(chapter.hazardId)) {
        save.knowledgeStamps.push(chapter.hazardId);
      }

      const wrongSet = new Set(results.reviewConcepts);
      const tested = new Set(this.questions.flatMap((q) => q.conceptIds));
      save.reviewConcepts = save.reviewConcepts.filter(
        (c) => !tested.has(c) || wrongSet.has(c),
      );
      for (const c of results.reviewConcepts) {
        if (!save.reviewConcepts.includes(c)) save.reviewConcepts.push(c);
      }

      this.newBadges = evaluateBadges();
      persist();
      audio.play(this.newBadges.length > 0 ? 'badge' : 'complete');
    }

    this.showSummary();
  }

  private showSummary(): void {
    this.clearContent();
    this.inSummary = true;
    this.pendingNext = () => this.continueToMap();

    const pal = getPalette();
    const holder = this.add.container(0, 0);
    this.contentHolder = holder;

    const results = this.computeResults();
    const chapter = getChapterForGroup(this.groupId);
    const allCorrect = results.correct === results.total;

    holder.add(makeText(this, W / 2, 220, '🎓', 76, '#1f2d1f'));
    holder.add(makeText(this, W / 2, 300, 'Checkpoint complete', fs(34), pal.accent, { bold: true }));
    holder.add(
      makeText(this, W / 2, 356, `You got ${results.correct} of ${results.total} correct`, fs(24), pal.text, {
        bold: true,
      }),
    );

    let y = 406;
    if (this.lastGain > 0) {
      holder.add(makeText(this, W / 2, y, `+${this.lastGain} resilience points`, fs(21), pal.accent, { bold: true }));
      y += 36;
    }
    if (chapter) {
      holder.add(
        makeText(this, W / 2, y, `📖 Knowledge stamp earned: ${chapter.hazardLabel.split(': ').pop()}`, fs(18), pal.textMuted, {
          wrap: 610,
        }),
      );
      y += 36;
    }
    for (const id of this.newBadges) {
      const badge = getBadge(id);
      if (!badge) continue;
      holder.add(makeText(this, W / 2, y, `🏅 New badge: ${badge.name}`, fs(19), pal.accent, { bold: true, wrap: 610 }));
      y += 34;
    }

    y += 24;
    if (results.reviewConcepts.length === 0) {
      holder.add(
        makeText(this, W / 2, y + 20, '✅ You answered every question correctly.', fs(21), pal.accent, {
          bold: true,
          wrap: 600,
        }),
      );
    } else {
      holder.add(makeText(this, W / 2, y + 10, 'Concepts to review', fs(22), pal.accent, { bold: true }));
      y += 52;
      for (const concept of results.reviewConcepts) {
        holder.add(
          makeText(this, W / 2, y, `• ${conceptLabel(concept)}`, fs(19), pal.text, { wrap: 600 }),
        );
        y += 34;
      }
    }

    let bottomY = 1180;
    const continueBtn = makeButton(this, W / 2, bottomY, 'Continue to campaign map', () => this.continueToMap(), {
      w: 560,
      h: 86,
      style: 'primary',
      size: 25,
    });
    holder.add(continueBtn);
    bottomY -= 92;
    holder.add(
      makeButton(
        this,
        W / 2,
        bottomY,
        'Retry checkpoint',
        () => {
          this.record.answers = {};
          this.record.hadMistake = true;
          this.syncRecord();
          persist();
          this.currentIndex = 0;
          this.showQuestion();
        },
        { w: 480, h: 74, style: 'secondary', size: 23 },
      ),
    );
    if (results.reviewConcepts.length > 0) {
      bottomY -= 84;
      holder.add(
        makeButton(
          this,
          W / 2,
          bottomY,
          'Review missed concepts',
          () => this.showReview(),
          { w: 520, h: 74, style: 'secondary', size: 23 },
        ),
      );
    }
  }

  private showReview(): void {
    if (this.reviewHolder) return;
    const pal = getPalette();
    const holder = this.add.container(0, 0).setDepth(500);
    this.reviewHolder = holder;

    holder.add(this.add.rectangle(W / 2, H / 2, W, H, pal.overlay, 0.6).setInteractive());
    holder.add(makePanel(this, W / 2, 610, 660, 980, pal.panel, pal.panelBorder));
    holder.add(makeText(this, W / 2, 162, 'Review missed concepts', fs(26), pal.accent, { bold: true }));

    let y = 226;
    let missed = 0;
    for (const q of this.questions) {
      if (this.record.answers[q.questionId] === q.correctOptionId) continue;
      missed += 1;
      const correctText = q.options.find((o) => o.id === q.correctOptionId)?.text ?? '';
      const block = makeText(
        this,
        W / 2,
        0,
        `Q: ${q.prompt}\n✔ ${correctText}\nWhy: ${q.explanation}`,
        fs(16),
        pal.text,
        { wrap: 590, align: 'left' },
      );
      block.setOrigin(0.5, 0);
      block.setPosition(W / 2, y);
      holder.add(block);
      y += block.height + 18;
    }
    if (missed === 0) {
      holder.add(makeText(this, W / 2, 400, 'You have no missed concepts here. Well done!', fs(20), pal.text, { wrap: 560 }));
    }

    holder.add(
      makeButton(
        this,
        W / 2,
        1160,
        'Close review',
        () => {
          holder.destroy();
          this.reviewHolder = undefined;
        },
        { w: 300, h: 70, style: 'primary', size: 24 },
      ),
    );
  }

  private continueToMap(): void {
    if (this.reviewHolder) return;
    const save = getSave();
    if (save.pendingCheckpoint === this.groupId) {
      save.pendingCheckpoint = null;
    }
    this.syncRecord();
    persist();
    this.scene.start('Map');
  }
}
