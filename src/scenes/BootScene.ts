import Phaser from 'phaser';
import { getSave } from '../core/state';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    const save = getSave();
    const pending = save.pendingCheckpoint;
    if (pending && !save.checkpoints[pending]?.completed) {
      this.scene.start('Checkpoint', { groupId: pending });
    } else {
      this.scene.start('Home');
    }
  }
}
