import Phaser from 'phaser';
import { addBackground, setupViewport, W, getPalette, makeText, makeButton, makeHeader, fs } from '../core/ui';
import { getSettings, updateSettings, resetSave } from '../core/state';

export class SettingsScene extends Phaser.Scene {
  private resetArmed = false;

  constructor() {
    super('Settings');
  }

  create(): void {
    addBackground(this);
    setupViewport(this);
    const pal = getPalette();
    const settings = getSettings();

    makeHeader(this, 'Settings', { onBack: () => this.scene.start('Home') });
    makeText(this, W / 2, 112, 'Saved on this device. Change what works best for you.', fs(18), pal.textMuted, {
      wrap: 620,
    });

    const restart = () => {
      this.resetArmed = false;
      this.scene.restart();
    };

    let y = 180;
    const rowH = 92;

    const addLabel = (label: string, sub?: string) => {
      makeText(this, 60, y - (sub ? 12 : 0), label, fs(22), pal.text, {
        bold: true,
        align: 'left',
        originX: 0,
      });
      if (sub) {
        makeText(this, 60, y + 16, sub, fs(15), pal.textMuted, { align: 'left', originX: 0, wrap: 340 });
      }
    };

    const addVolumeRow = (label: string, value: number, onChange: (next: number) => void) => {
      addLabel(label, `${value}%`);
      makeButton(
        this,
        506,
        y,
        '−',
        () => {
          onChange(Math.max(0, value - 10));
          restart();
        },
        { w: 66, h: 58, style: 'secondary', size: 30 },
      );
      makeText(this, 580, y, `${value}%`, fs(21), pal.text, { bold: true });
      makeButton(
        this,
        654,
        y,
        '+',
        () => {
          onChange(Math.min(100, value + 10));
          restart();
        },
        { w: 66, h: 58, style: 'secondary', size: 30 },
      );
      y += rowH;
    };

    const addToggleRow = (label: string, value: boolean, sub: string | undefined, onChange: (next: boolean) => void) => {
      addLabel(label, sub);
      makeButton(
        this,
        586,
        y,
        value ? 'On' : 'Off',
        () => {
          onChange(!value);
          restart();
        },
        { w: 180, h: 62, style: value ? 'primary' : 'secondary', size: 22 },
      );
      y += rowH;
    };

    addVolumeRow('Music volume', settings.music, (v) => updateSettings({ music: v }));
    addVolumeRow('Sound effects volume', settings.sfx, (v) => updateSettings({ sfx: v }));
    addToggleRow('Mute all sound', settings.muted, undefined, (v) => updateSettings({ muted: v }));
    addToggleRow('Reduced motion', settings.reducedMotion, 'Turns off pulsing and moving effects.', (v) =>
      updateSettings({ reducedMotion: v }),
    );
    addToggleRow('Large text', settings.largeText, 'Makes body text bigger.', (v) => updateSettings({ largeText: v }));
    addToggleRow('High contrast', settings.highContrast, 'Stronger contrast for text and panels.', (v) =>
      updateSettings({ highContrast: v }),
    );
    addToggleRow('Captions and text alerts', settings.captions, 'All sound cues also show as text.', (v) =>
      updateSettings({ captions: v }),
    );

    y += 12;
    makeButton(
      this,
      W / 2,
      y + 20,
      this.resetArmed ? 'Tap again to erase all progress' : 'Reset progress',
      () => {
        if (!this.resetArmed) {
          this.resetArmed = true;
          this.scene.restart();
          return;
        }
        this.resetArmed = false;
        resetSave();
        this.scene.start('Home');
      },
      { w: 480, h: 78, style: this.resetArmed ? 'danger' : 'secondary', size: 23 },
    );

    makeText(
      this,
      W / 2,
      1220,
      'AgriDisaster Rescue is educational and does not replace emergency services or professional advice.',
      fs(15),
      pal.textMuted,
      { wrap: 620 },
    );
  }
}
