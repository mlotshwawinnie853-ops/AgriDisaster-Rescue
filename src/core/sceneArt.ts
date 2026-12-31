import Phaser from 'phaser';
import type { Environment, Region } from '../content/levels';

/** Small deterministic pseudo-random generator so scenes look the same each time. */
function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface Theme {
  skyTop: number;
  skyBottom: number;
  sun: number;
  hillFar: number;
  hillNear: number;
  soil: number;
  soilLine: number;
  crop: number;
  cropDark: number;
  tree: number;
  treeDark: number;
}

const THEMES: Record<Region, Theme> = {
  dryland: {
    skyTop: 0x9fd8f0,
    skyBottom: 0xfde9b8,
    sun: 0xffd54f,
    hillFar: 0xd9c08a,
    hillNear: 0xc4a66a,
    soil: 0xcf9a5c,
    soilLine: 0xb07c42,
    crop: 0xb7b24a,
    cropDark: 0x8a8a32,
    tree: 0x9c8f4a,
    treeDark: 0x6f6633,
  },
  riverland: {
    skyTop: 0x9ed7f2,
    skyBottom: 0xdff3f8,
    sun: 0xffe082,
    hillFar: 0x9ccf8f,
    hillNear: 0x77b56c,
    soil: 0x8b5a34,
    soilLine: 0x6e4423,
    crop: 0x4caf50,
    cropDark: 0x2e7d32,
    tree: 0x3f9142,
    treeDark: 0x27602a,
  },
  woodland: {
    skyTop: 0xa9d3ea,
    skyBottom: 0xf3e3c3,
    sun: 0xffcf6b,
    hillFar: 0x97b583,
    hillNear: 0x6f9463,
    soil: 0x9a7448,
    soilLine: 0x7b5a34,
    crop: 0x6aa84f,
    cropDark: 0x3f7a2e,
    tree: 0x3e7d3a,
    treeDark: 0x234d20,
  },
};

function addEmoji(scene: Phaser.Scene, x: number, y: number, icon: string, size: number): void {
  scene.add.text(x, y, icon, { fontSize: `${size}px` }).setOrigin(0.5).setAlpha(0.95);
}

/** Kraal: fence, gate, hut with a lamp, water trough, dam and a few animals. */
function drawKraal(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  // Dam behind the fence on the left.
  g.fillStyle(0x4fa8d8, 1);
  g.fillEllipse(x + w * 0.13, y + h * 0.58, w * 0.2, h * 0.07);
  g.fillStyle(0x8fd3f0, 0.7);
  g.fillEllipse(x + w * 0.13, y + h * 0.575, w * 0.12, h * 0.025);

  // Hut on the right with a lit window.
  const hx = x + w * 0.8;
  const hy = y + h * 0.42;
  g.fillStyle(0xd9c39b, 1);
  g.fillRect(hx, hy, w * 0.13, h * 0.13);
  g.fillStyle(0x8d6e63, 1);
  g.fillTriangle(hx - 8, hy, hx + w * 0.065, hy - h * 0.08, hx + w * 0.13 + 8, hy);
  g.fillStyle(0xffe082, 1);
  g.fillRect(hx + w * 0.05, hy + h * 0.045, w * 0.035, h * 0.04);

  // Kraal fence across the scene.
  const fx1 = x + w * 0.2;
  const fx2 = x + w * 0.74;
  const fy = y + h * 0.56;
  const fh = h * 0.13;
  g.lineStyle(5, 0x7b5a34, 1);
  g.lineBetween(fx1, fy + fh * 0.3, fx2, fy + fh * 0.3);
  g.lineBetween(fx1, fy + fh * 0.85, fx2, fy + fh * 0.85);
  const posts = 9;
  for (let i = 0; i <= posts; i++) {
    const px = fx1 + ((fx2 - fx1) * i) / posts;
    g.lineBetween(px, fy, px, fy + fh);
  }
  // Gate posts on the left part of the fence.
  g.fillStyle(0x5d4037, 1);
  g.fillRect(x + w * 0.24, fy - 4, 7, fh + 8);
  g.fillRect(x + w * 0.34, fy - 4, 7, fh + 8);

  // Water trough in front of the fence on the left.
  const tx = x + w * 0.14;
  const ty = y + h * 0.78;
  g.fillStyle(0x8b5a34, 1);
  g.fillRoundedRect(tx - 44, ty - 16, 88, 32, 8);
  g.fillStyle(0x4fa8d8, 1);
  g.fillRoundedRect(tx - 36, ty - 10, 72, 16, 6);

  // Livestock in the kraal.
  addEmoji(scene, x + w * 0.56, y + h * 0.68, '🐄', 36);
  addEmoji(scene, x + w * 0.68, y + h * 0.72, '🐐', 28);
}

/** Open grazing pasture with thick bush on the right edge. */
function drawGrazing(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  // Thick bush along the right edge.
  g.fillStyle(0x2f5d2a, 1);
  g.fillEllipse(x + w * 0.94, y + h * 0.62, w * 0.24, h * 0.3);
  g.fillEllipse(x + w * 0.86, y + h * 0.56, w * 0.18, h * 0.22);
  g.fillStyle(0x3f7a2e, 1);
  g.fillEllipse(x + w * 0.92, y + h * 0.55, w * 0.16, h * 0.16);
  g.fillEllipse(x + w * 0.82, y + h * 0.53, w * 0.12, h * 0.12);

  // Water point in the open, away from the bush.
  g.fillStyle(0x4fa8d8, 1);
  g.fillEllipse(x + w * 0.1, y + h * 0.6, w * 0.14, h * 0.06);
  g.fillStyle(0x8fd3f0, 0.7);
  g.fillEllipse(x + w * 0.1, y + h * 0.595, w * 0.08, h * 0.02);

  // Herd together in the open.
  addEmoji(scene, x + w * 0.32, y + h * 0.66, '🐄', 34);
  addEmoji(scene, x + w * 0.45, y + h * 0.69, '🐄', 30);
  addEmoji(scene, x + w * 0.39, y + h * 0.72, '🐐', 26);
}

/** Grain store interior: wall, wooden floor and grain sacks. */
function drawGrainStore(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number): void {
  // Back wall.
  g.fillStyle(0xdcc9a4, 1);
  g.fillRect(x, y, w, h * 0.56);
  g.lineStyle(3, 0xbca77f, 0.7);
  for (let i = 1; i < 6; i++) {
    const ly = y + (h * 0.56 * i) / 6;
    g.lineBetween(x, ly, x + w, ly);
  }
  // Roof beam.
  g.fillStyle(0x8d6e63, 1);
  g.fillRect(x, y, w, h * 0.09);
  // Door opening with daylight on the left.
  g.fillStyle(0x7b5a34, 1);
  g.fillRoundedRect(x + w * 0.05, y + h * 0.14, w * 0.17, h * 0.4, 8);
  g.fillStyle(0xfbe9b0, 0.95);
  g.fillRoundedRect(x + w * 0.068, y + h * 0.16, w * 0.134, h * 0.36, 6);
  // Floor.
  g.fillStyle(0x9a7448, 1);
  g.fillRect(x, y + h * 0.56, w, h * 0.44);
  g.lineStyle(3, 0x7b5a34, 0.55);
  for (let i = 1; i < 5; i++) {
    const ly = y + h * 0.56 + (h * 0.44 * i) / 5;
    g.lineBetween(x, ly, x + w, ly);
  }
  // Grain sacks stacked at the back right.
  const sacks: Array<[number, number, number]> = [
    [0.6, 0.6, 64],
    [0.75, 0.61, 70],
    [0.88, 0.58, 58],
    [0.67, 0.47, 52],
  ];
  for (const [fx, fy, size] of sacks) {
    const sx = x + w * fx;
    const sy = y + h * fy;
    g.fillStyle(0xc9ad7a, 1);
    g.fillEllipse(sx, sy + size * 0.12, size * 1.05, size * 0.5);
    g.fillStyle(0xe0cfa8, 1);
    g.fillEllipse(sx, sy, size, size * 1.12);
    g.fillStyle(0x8d6e63, 1);
    g.fillTriangle(sx - 8, sy - size * 0.52, sx + 8, sy - size * 0.52, sx, sy - size * 0.68);
  }
  // Spilled grain on the floor.
  g.fillStyle(0xf2d06b, 1);
  for (let i = 0; i < 12; i++) {
    g.fillCircle(x + w * (0.26 + (i % 6) * 0.022), y + h * (0.74 + Math.floor(i / 6) * 0.03), 3);
  }
}

/** Draw a stylised Southern African farm scene inside the given rectangle. */
export function drawFarmScene(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  region: Region,
  environment: Environment = 'field',
): void {
  const theme = THEMES[region];
  const g = scene.add.graphics();
  const rand = seeded(region.length * 997 + Math.round(w + h) + environment.length * 131);

  // Clip drawing to the scene rectangle via a mask.
  const maskShape = scene.make.graphics({ x: 0, y: 0 }, false);
  maskShape.fillStyle(0xffffff, 1);
  maskShape.fillRoundedRect(x, y, w, h, 20);
  const mask = maskShape.createGeometryMask();

  g.setMask(mask);

  const finish = () => {
    // Frame.
    g.lineStyle(5, 0xffffff, 0.9);
    g.strokeRoundedRect(x, y, w, h, 20);
    g.clearMask();
    maskShape.destroy();
  };

  if (environment === 'store') {
    drawGrainStore(g, x, y, w, h);
    finish();
    return;
  }

  // Sky bands.
  const bands = 8;
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1);
    const color = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(theme.skyTop),
      Phaser.Display.Color.ValueToColor(theme.skyBottom),
      100,
      t * 100,
    );
    g.fillStyle(Phaser.Display.Color.GetColor(color.r, color.g, color.b), 1);
    g.fillRect(x, y + (h * 0.45 * i) / bands, w, (h * 0.45) / bands + 1);
  }

  // Sun.
  const sunX = x + w * 0.82;
  const sunY = y + h * 0.16;
  g.fillStyle(theme.sun, 0.35);
  g.fillCircle(sunX, sunY, 62);
  g.fillStyle(theme.sun, 1);
  g.fillCircle(sunX, sunY, 40);

  // Distant hills.
  g.fillStyle(theme.hillFar, 1);
  g.fillEllipse(x + w * 0.25, y + h * 0.46, w * 0.85, h * 0.2);
  g.fillEllipse(x + w * 0.78, y + h * 0.46, w * 0.9, h * 0.22);

  // Ground.
  g.fillStyle(theme.hillNear, 1);
  g.fillRect(x, y + h * 0.42, w, h * 0.6);

  if (environment === 'field') {
    g.fillStyle(theme.soil, 1);
    g.fillRect(x, y + h * 0.5, w, h * 0.5);
    // Soil furrows.
    g.lineStyle(4, theme.soilLine, 0.55);
    for (let i = 0; i < 7; i++) {
      const fy = y + h * (0.56 + i * 0.065);
      g.lineBetween(x, fy, x + w, fy);
    }
  } else {
    // Grass pasture for the kraal and grazing scenes.
    g.fillStyle(environment === 'grazing' ? 0x7fae5a : 0x8aa85c, 1);
    g.fillRect(x, y + h * 0.5, w, h * 0.5);
    // Trampled dirt yard.
    g.fillStyle(theme.soil, 1);
    g.fillEllipse(x + w * 0.5, y + h * 0.88, w * 1.2, h * 0.44);
    // Grass tufts.
    g.fillStyle(theme.cropDark, 0.7);
    for (let i = 0; i < 16; i++) {
      const gx = x + w * rand();
      const gy = y + h * (0.54 + rand() * 0.1);
      g.fillEllipse(gx, gy, 16, 6);
    }
  }

  // Background trees.
  const treeCount = region === 'woodland' ? 7 : 4;
  for (let i = 0; i < treeCount; i++) {
    const tx = x + w * ((i + 0.5) / treeCount) + (rand() - 0.5) * 30;
    const ty = y + h * (0.42 + (region === 'woodland' ? 0.02 : 0.01));
    const scale = 0.7 + rand() * 0.5;
    g.fillStyle(theme.treeDark, 1);
    g.fillRect(tx - 5 * scale, ty - 45 * scale, 10 * scale, 50 * scale);
    g.fillStyle(theme.tree, 1);
    g.fillCircle(tx, ty - 62 * scale, 30 * scale);
    g.fillCircle(tx - 22 * scale, ty - 46 * scale, 22 * scale);
    g.fillCircle(tx + 22 * scale, ty - 46 * scale, 22 * scale);
  }

  if (environment === 'field') {
    if (region === 'riverland') {
      // River across the middle distance.
      g.fillStyle(0x4fa8d8, 1);
      g.fillEllipse(x + w * 0.5, y + h * 0.56, w * 1.1, h * 0.16);
      g.fillStyle(0x8fd3f0, 0.7);
      g.fillEllipse(x + w * 0.45, y + h * 0.555, w * 0.55, h * 0.05);
    }
    if (region === 'dryland') {
      // Farmhouse and water tank.
      const hx = x + w * 0.72;
      const hy = y + h * 0.4;
      g.fillStyle(0xf2e2c4, 1);
      g.fillRect(hx, hy, 78, 56);
      g.fillStyle(0xa3472b, 1);
      g.fillTriangle(hx - 8, hy, hx + 39, hy - 34, hx + 86, hy);
      g.fillStyle(0x5d4037, 1);
      g.fillRect(hx + 30, hy + 24, 18, 32);
      g.fillStyle(0x8fb8c9, 1);
      g.fillCircle(hx - 42, hy + 34, 22);
      g.fillStyle(0x607d8b, 1);
      g.fillRect(hx - 70, hy + 52, 56, 6);
    }
  } else if (environment === 'kraal') {
    drawKraal(scene, g, x, y, w, h);
  } else if (environment === 'grazing') {
    drawGrazing(scene, g, x, y, w, h);
  }

  if (environment === 'field') {
    // Crop rows.
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      const rowY = y + h * (0.66 + r * 0.11);
      const plantCount = 8 - r;
      for (let i = 0; i < plantCount; i++) {
        const px = x + w * ((i + 0.4) / plantCount) + (rand() - 0.5) * 10;
        const rowScale = 0.75 + r * 0.14;
        g.fillStyle(theme.cropDark, 1);
        g.fillRect(px - 3, rowY - 8 * rowScale, 6, 30 * rowScale);
        g.fillStyle(theme.crop, 1);
        g.fillEllipse(px - 14 * rowScale, rowY - 12 * rowScale, 26 * rowScale, 10 * rowScale);
        g.fillEllipse(px + 14 * rowScale, rowY - 18 * rowScale, 26 * rowScale, 10 * rowScale);
        g.fillEllipse(px, rowY - 26 * rowScale, 12 * rowScale, 22 * rowScale);
      }
    }
    // Foreground plants on the left and right edges.
    g.fillStyle(theme.cropDark, 1);
    g.fillEllipse(x + 26, y + h - 16, 90, 60);
    g.fillEllipse(x + w - 30, y + h - 12, 100, 56);
  }

  finish();
}
