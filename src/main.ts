import Phaser from 'phaser';
import './style.css';
import { audio } from './core/audio';
import { BootScene } from './scenes/BootScene';
import { HomeScene } from './scenes/HomeScene';
import { MapScene } from './scenes/MapScene';
import { BriefingScene } from './scenes/BriefingScene';
import { GameplayScene } from './scenes/GameplayScene';
import { ResultScene } from './scenes/ResultScene';
import { CheckpointScene } from './scenes/CheckpointScene';
import { KnowledgeHubScene } from './scenes/KnowledgeHubScene';
import { RewardsScene } from './scenes/RewardsScene';
import { SettingsScene } from './scenes/SettingsScene';
import { DrillsScene } from './scenes/DrillsScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 720,
  height: 1280,
  backgroundColor: '#eaf3dc',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    BootScene,
    HomeScene,
    MapScene,
    BriefingScene,
    GameplayScene,
    ResultScene,
    CheckpointScene,
    KnowledgeHubScene,
    RewardsScene,
    SettingsScene,
    DrillsScene,
  ],
};

new Phaser.Game(config);

// Browsers need a user gesture before audio can play.
window.addEventListener(
  'pointerdown',
  () => {
    audio.unlock();
  },
  { once: true },
);
