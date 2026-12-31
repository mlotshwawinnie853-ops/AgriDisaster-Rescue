import Phaser from 'phaser';
import type { Region } from '../content/levels';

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

/** Draw a stylised Southern African farm scene inside the given rectangle. */
export function drawFarmScene(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  region: Region,
): void {
  const theme = THEMES[region];
  const g = scene.add.graphics();
  const rand = seeded(region.length * 997 + Math.round(w + h));

  // Clip drawing to the scene rectangle via a mask.
  const maskShape = scene.make.graphics({ x: 0, y: 0 }, false);
  maskShape.fillStyle(0xffffff, 1);
  maskShape.fillRoundedRect(x, y, w, h, 20);
  const mask = maskShape.createGeometryMask();

  g.setMask(mask);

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

  // Field ground.
  g.fillStyle(theme.hillNear, 1);
  g.fillRect(x, y + h * 0.42, w, h * 0.6);
  g.fillStyle(theme.soil, 1);
  g.fillRect(x, y + h * 0.5, w, h * 0.5);

  // Soil furrows.
  g.lineStyle(4, theme.soilLine, 0.55);
  for (let i = 0; i < 7; i++) {
    const fy = y + h * (0.56 + i * 0.065);
    g.lineBetween(x, fy, x + w, fy);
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

  // Region-specific features.
  if (region === 'riverland') {
    // River across the middle distance.
    g.fillStyle(0x4fa8d8, 1);
    g.fillEllipse(x + w * 0.5, y + h * 0.56, w * 1.1, h * 0.16);
    g.fillStyle(0x8fd3f0, 0.7);
    g.fillEllipse(x + w * 0.45, y + h * 0.555, w * 0.55, h * 0.05);
  }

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
  } else if (region === 'woodland') {
    // Kraal fence and hut on the right.
    const kx = x + w * 0.68;
    const ky = y + h * 0.42;
    g.lineStyle(5, 0x7b5a34, 1);
    for (let i = 0; i <= 6; i++) {
      const px = kx + i * 16;
      g.lineBetween(px, ky, px, ky + 42);
    }
    g.lineBetween(kx, ky + 12, kx + 96, ky + 12);
    g.lineBetween(kx, ky + 30, kx + 96, ky + 30);
    g.fillStyle(0xd9c39b, 1);
    g.fillEllipse(kx + 48, ky + 62, 84, 44);
    g.fillStyle(0x8d6e63, 1);
    g.fillTriangle(kx + 8, ky + 62, kx + 48, ky + 34, kx + 88, ky + 62);
  }

  // Foreground plants on the left and right edges.
  g.fillStyle(theme.cropDark, 1);
  g.fillEllipse(x + 26, y + h - 16, 90, 60);
  g.fillEllipse(x + w - 30, y + h - 12, 100, 56);

  // Frame.
  g.lineStyle(5, 0xffffff, 0.9);
  g.strokeRoundedRect(x, y, w, h, 20);
  g.clearMask();
  maskShape.destroy();
}
