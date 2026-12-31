import Phaser from 'phaser';
import { audio } from './audio';
import { getSettings } from './state';

export const W = 720;
export const H = 1280;
export const FONT = "'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export interface Palette {
  bg: number;
  panel: number;
  panelBorder: number;
  panelAlt: number;
  text: string;
  textMuted: string;
  accent: string;
  success: number;
  warning: number;
  danger: number;
  overlay: number;
}

export function getPalette(): Palette {
  const high = getSettings().highContrast;
  return {
    bg: high ? 0x101810 : 0xecf4dd,
    panel: high ? 0x000000 : 0xffffff,
    panelBorder: high ? 0xffffff : 0xb9c9a5,
    panelAlt: high ? 0x111111 : 0xf7f4e9,
    text: high ? '#ffffff' : '#1f2d1f',
    textMuted: high ? '#e8e8e8' : '#4f5d4c',
    accent: high ? '#ffe066' : '#1b5e20',
    success: high ? 0x00e676 : 0x2e7d32,
    warning: high ? 0xffd600 : 0xe08a00,
    danger: high ? 0xff5252 : 0xc62828,
    overlay: 0x000000,
  };
}

/** Scale body text when the large-text setting is on. */
export function fs(size: number): number {
  const large = getSettings().largeText;
  return large ? Math.round(size * 1.14) : size;
}

export interface TextOpts {
  bold?: boolean;
  wrap?: number;
  align?: 'left' | 'center' | 'right';
  originX?: number;
  originY?: number;
  bg?: string;
  padding?: number;
  lineSpacing?: number;
}

export function makeText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  str: string,
  size: number,
  color: string,
  opts: TextOpts = {},
): Phaser.GameObjects.Text {
  const style: Phaser.Types.GameObjects.Text.TextStyle = {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color,
    align: opts.align ?? 'center',
    fontStyle: opts.bold ? 'bold' : 'normal',
    lineSpacing: opts.lineSpacing ?? 4,
  };
  if (opts.wrap) {
    style.wordWrap = { width: opts.wrap, useAdvancedWrap: true };
  }
  if (opts.bg) {
    style.backgroundColor = opts.bg;
    style.padding = { left: opts.padding ?? 8, right: opts.padding ?? 8, top: 4, bottom: 4 };
  }
  return scene.add
    .text(x, y, str, style)
    .setOrigin(opts.originX ?? 0.5, opts.originY ?? 0.5);
}

export function addBackground(scene: Phaser.Scene): void {
  const pal = getPalette();
  // Large background so the colour fills the whole screen at any aspect ratio.
  scene.add.rectangle(W / 2, H / 2, 9000, 9000, pal.bg).setDepth(-10);
}

/** Fit the 720x1280 design to the device screen. Extra space shows the game background. */
export function setupViewport(scene: Phaser.Scene): void {
  const cam = scene.cameras.main;
  const apply = () => {
    const gw = scene.scale.width;
    const gh = scene.scale.height;
    if (!gw || !gh) return;
    const zoom = Math.min(gw / W, gh / H);
    cam.setZoom(zoom);
    cam.centerOn(W / 2, H / 2);
  };
  apply();
  scene.scale.on('resize', apply);
  scene.events.once('shutdown', () => {
    scene.scale.off('resize', apply);
  });
}

export function makePanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: number,
  border: number,
  radius = 22,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(fill, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, radius);
  g.lineStyle(3, border, 1);
  g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, radius);
  return g;
}

export type ButtonStyle = 'primary' | 'secondary' | 'amber' | 'danger' | 'disabled';

export interface ButtonOpts {
  w?: number;
  h?: number;
  style?: ButtonStyle;
  size?: number;
}

const BUTTON_STYLES: Record<ButtonStyle, { fill: number; border: number; text: string }> = {
  primary: { fill: 0x2e7d32, border: 0x17411a, text: '#ffffff' },
  secondary: { fill: 0xf7f4e9, border: 0x7d6b4f, text: '#1f2d1f' },
  amber: { fill: 0xe08a00, border: 0x8a5200, text: '#ffffff' },
  danger: { fill: 0xc62828, border: 0x7a1616, text: '#ffffff' },
  disabled: { fill: 0x9aa39a, border: 0x6f776f, text: '#f2f2f2' },
};

export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  opts: ButtonOpts = {},
): Phaser.GameObjects.Container {
  const w = opts.w ?? 520;
  const h = opts.h ?? 76;
  const style = opts.style ?? 'primary';
  const high = getSettings().highContrast;
  const colors = BUTTON_STYLES[style];

  const container = scene.add.container(x, y);
  const bg = scene.add.graphics();
  const txt = scene.add
    .text(0, 0, label, {
      fontFamily: FONT,
      fontSize: `${opts.size ?? 26}px`,
      color: high && style === 'secondary' ? '#000000' : colors.text,
      fontStyle: 'bold',
      align: 'center',
      wordWrap: { width: w - 36, useAdvancedWrap: true },
    })
    .setOrigin(0.5);
  container.add([bg, txt]);

  const draw = (hover: boolean, pressed: boolean) => {
    bg.clear();
    const dx = pressed ? 2 : 0;
    const dy = pressed ? 3 : 0;
    const r = 16;
    bg.fillStyle(0x000000, 0.18);
    bg.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, r);
    bg.fillStyle(colors.fill, 1);
    bg.fillRoundedRect(-w / 2 + dx, -h / 2 + dy, w, h, r);
    bg.lineStyle(high || hover ? 4 : 3, high ? 0xffffff : colors.border, 1);
    bg.strokeRoundedRect(-w / 2 + dx, -h / 2 + dy, w, h, r);
  };
  draw(false, false);

  container.setSize(w, h);
  // Containers use a 0.5 origin for input. Phaser adds displayOrigin (w/2, h/2)
  // to the local point before the hit test, so the hit rectangle starts at 0,0.
  container.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
  container.input!.cursor = 'pointer';

  if (style !== 'disabled') {
    container.on('pointerover', () => draw(true, false));
    container.on('pointerout', () => draw(false, false));
    container.on('pointerdown', () => {
      draw(true, true);
      audio.play('tap');
      onClick();
    });
    container.on('pointerup', () => draw(true, false));
  }
  return container;
}

export function makeHeader(
  scene: Phaser.Scene,
  title: string,
  opts: { onBack?: () => void; rightText?: string } = {},
): void {
  const pal = getPalette();
  const titleX = opts.onBack ? 130 : W / 2;
  const align = opts.onBack ? 'left' : 'center';
  const originX = opts.onBack ? 0 : 0.5;
  makeText(scene, titleX, 62, title, fs(34), pal.accent, {
    bold: true,
    align,
    originX,
    wrap: opts.rightText ? 380 : 640,
  });
  if (opts.onBack) {
    makeButton(scene, 74, 62, 'Back', opts.onBack, { w: 112, h: 54, style: 'secondary', size: 20 });
  }
  if (opts.rightText) {
    makeText(scene, W - 30, 62, opts.rightText, fs(20), pal.text, {
      bold: true,
      align: 'right',
      originX: 1,
      originY: 0.5,
    });
  }
}

export function toast(scene: Phaser.Scene, message: string, y = 1180): void {
  const pal = getPalette();
  const t = makeText(scene, W / 2, y, message, fs(20), '#ffffff', {
    bold: true,
    wrap: 600,
    bg: '#1f2d1f',
    padding: 14,
  });
  t.setDepth(1000);
  scene.tweens.add({
    targets: t,
    alpha: { from: 1, to: 0 },
    delay: 1900,
    duration: 500,
    onComplete: () => t.destroy(),
  });
}

export interface SelectCard {
  container: Phaser.GameObjects.Container;
  setSelected: (selected: boolean, locked: boolean) => void;
}

/** A selectable answer card. It does not submit by itself. */
export function makeSelectCard(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  tag: string,
  label: string,
  onSelect: () => void,
  fontSize = 24,
): SelectCard {
  const pal = getPalette();
  const container = scene.add.container(x, y);
  const bg = scene.add.graphics();
  const tagBg = scene.add.graphics();
  const tagText = makeText(scene, -w / 2 + 40, 0, tag, fontSize, '#ffffff', { bold: true });
  const txt = makeText(scene, 34, 0, label, fontSize, pal.text, {
    align: 'left',
    originX: 0,
    originY: 0.5,
    wrap: w - 130,
  });
  container.add([bg, tagBg, tagText, txt]);
  container.setSize(w, h);
  // Containers use a 0.5 origin for input, so the hit rectangle starts at 0,0.
  container.setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
  container.input!.cursor = 'pointer';

  const draw = (selected: boolean, hover: boolean) => {
    bg.clear();
    bg.fillStyle(selected ? 0xdff2d4 : pal.panelAlt, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
    bg.lineStyle(selected ? 5 : 3, selected ? 0x2e7d32 : hover ? 0x7d6b4f : pal.panelBorder, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
    tagBg.clear();
    tagBg.fillStyle(selected ? 0x1b5e20 : 0x8d6e63, 1);
    tagBg.fillCircle(-w / 2 + 40, 0, 24);
  };
  draw(false, false);

  container.on('pointerover', () => draw(container.getData('selected') === true, true));
  container.on('pointerout', () => draw(container.getData('selected') === true, false));
  container.on('pointerdown', () => {
    if (container.getData('locked') === true) return;
    audio.play('select');
    onSelect();
  });

  const setSelected = (selected: boolean, locked: boolean) => {
    container.setData('selected', selected);
    container.setData('locked', locked);
    container.input!.cursor = locked ? 'default' : 'pointer';
    draw(selected, false);
  };

  return { container, setSelected };
}
