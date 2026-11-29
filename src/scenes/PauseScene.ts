import Phaser from 'phaser';
import { applyColorblind } from '../systems/Settings';
import { GAME_H, GAME_W } from '../config';
import { button, menuNav, panel, textStyle } from '../gfx/ui';
import { playSfx } from '../systems/Audio';
import type {Part2PilotScene} from './Part2PilotScene';

// Pausa por cima da fase (ESC ou P): continuar, reiniciar ou voltar ao mapa.
export class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  private part2=false;
  create(data:{part2?:boolean}={}) {
    this.part2=!!data.part2;
    applyColorblind(this);
    playSfx(this, 'pause', 0);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x120d1a, 0.6).setOrigin(0);
    panel(this, GAME_W / 2, GAME_H / 2, 480, 480);
    this.add.text(GAME_W / 2, GAME_H / 2 - 180, 'Pausa', textStyle(44, '#3b2252')).setOrigin(0.5).setStroke('#ffffff', 6);

    const cx = GAME_W / 2;
    const buttons = [
      button(this, cx, GAME_H / 2 - 90, 340, 'Continuar', () => this.resume()),
      button(this, cx, GAME_H / 2 - 10, 340, this.part2?'Voltar ao checkpoint':'Reiniciar fase', () => this.leave(() => {if(this.part2){const g=this.scene.get('Part2Pilot') as Part2PilotScene;g.recoverCheckpoint();this.scene.resume('Part2Pilot');}else this.scene.get('Game').scene.restart();})),
      button(this, cx, GAME_H / 2 + 70, 340, 'Opções', () => {
        this.scene.sleep();
        this.scene.launch('Options', { from: 'Pause' });
      }),
      button(this, cx, GAME_H / 2 + 150, 340, 'Mapa do mundo', () =>
        this.leave(() => {
          if(this.part2){(this.scene.get('Part2Pilot') as Part2PilotScene).leave();return;}
          this.scene.stop('Game');
          this.scene.stop('Hud');
          const g = this.scene.get('Game') as Phaser.Scene & { level?: { world: number } };
          this.scene.start('WorldMap', { world: g.level?.world ?? 1 });
        }),
      ),
    ];
    menuNav(this, buttons);
    this.input.keyboard!.on('keydown-ESC', () => this.resume());
    this.input.keyboard!.on('keydown-P', () => this.resume());
  }

  private resume() {
    this.scene.resume(this.part2?'Part2Pilot':'Game');
    this.scene.stop();
  }

  private leave(action: () => void) {
    this.scene.stop();
    action();
  }
}
