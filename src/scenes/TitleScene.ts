import Phaser from 'phaser';
import { applyColorblind, getSettings } from '../systems/Settings';
import { GAME_H, GAME_W, RAINBOW } from '../config';
import { has } from '../gfx/art';
import { button, menuNav, textStyle } from '../gfx/ui';
import { playMusic } from '../systems/Audio';
import { isTouchDevice } from '../systems/Touch';
import { INTRO } from './CutsceneScene';
import { clearPart2 } from '../world/Part2';
import { enterPart2 } from './Part2MapScene';
import { clearSave, hasSave, loadSave } from '../systems/Save';

// Tela título: fundo ilustrado, logo flutuando e o menu inicial.
export class TitleScene extends Phaser.Scene {
  private transitioning=false;
  constructor() {
    super('Title');
  }

  create(data: { chapters?: boolean } = {}) {
    this.transitioning=false;
    applyColorblind(this);
    if (has(this, 'title_bg')) this.add.image(GAME_W / 2, GAME_H / 2, 'title_bg').setDisplaySize(GAME_W, (GAME_W / 1536) * 1024);
    else this.add.rectangle(0, 0, GAME_W, GAME_H, 0x4b2a7a).setOrigin(0);

    // faíscas subindo
    if(!getSettings().reduceMotion&&getSettings().quality!=='low')this.add.particles(0, GAME_H + 10, 'dot', {
      x: { min: 0, max: GAME_W },
      speedY: { min: -60, max: -20 },
      lifespan: 9000,
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: RAINBOW,
      frequency: 220,
    });

    const logo = has(this, 'logo')
      ? this.add.image(GAME_W / 2 - 150, 150, 'logo').setScale(0.72)
      : this.add.text(GAME_W / 2 - 150, 150, 'PRISMA', textStyle(110)).setOrigin(0.5);
    if(!getSettings().reduceMotion)this.tweens.add({ targets: logo, y: logo.y + 10, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.add.text(GAME_W / 2 - 150, 285, 'Devolva as cores ao mundo', textStyle(28, '#fff3c4')).setOrigin(0.5);

    const saved = hasSave();
    const x = GAME_W / 2 - 150;
    if(data.chapters&&saved){
      const unlocked=loadSave().finished;
      const choices=[button(this,x,420,430,'PRISMA I · Mundos 1–7',()=>this.go(false,true))];
      if(unlocked)choices.push(button(this,x,500,430,'PRISMA II · Mundos 8–14',()=>{if(this.transitioning)return;this.transitioning=true;enterPart2(this);}));
      else this.add.text(x,500,'PRISMA II · Conclua a Parte I',textStyle(22,'#ddd1ef')).setOrigin(.5);
      choices.push(button(this,x,580,360,'Voltar',()=>this.backToTitle()));
      menuNav(this,choices);
      this.input.keyboard!.once('keydown-ESC',()=>this.backToTitle());
      this.cameras.main.fadeIn(300);playMusic(this,'title');return;
    }
    const buttons = [button(this, x, 420, 360, saved ? 'Continuar jogo' : 'Começar', () => this.go(!saved))];
    if (saved) {
      let armed = false;
      const reset = button(this, x, 500, 360, 'Novo jogo', () => {
        if (!armed) {
          armed = true;
          (reset.root.list[1] as Phaser.GameObjects.Text).setText('Apagar progresso?');
          return;
        }
        clearSave();
        clearPart2();
        this.go(true);
      });
      buttons.push(reset);
    }
    buttons.push(button(this, x, saved ? 580 : 500, 360, 'Opções', () => this.scene.start('Options', { from: 'Title' })));
    buttons.push(button(this, x, saved ? 650 : 580, 360, 'PRISMA II · Spatial 3D', () => {
      if(this.transitioning)return;
      this.transitioning=true;
      window.location.assign(new URL('./spatial.html', window.location.href).href);
    }));
    menuNav(this, buttons);

    if (!isTouchDevice()) this.add.text(16, GAME_H - 38, '↑ ↓ escolher · ENTER confirmar', textStyle(22)).setAlpha(0.85);
    this.cameras.main.fadeIn(500);
    playMusic(this, 'title');
  }

  private backToTitle(){if(this.transitioning)return;this.transitioning=true;this.scene.restart({chapters:false});}

  /** Jogo novo começa pela abertura; continuar vai direto ao mapa. */
  private go(intro = false, selected=false) {
    if(this.transitioning)return;
    this.transitioning=true;
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(320, () =>
      intro ? this.scene.start('Cutscene', { slides: INTRO, next: 'Map' }) : selected ? this.scene.start('Map',{chapter:1}) : this.scene.restart({chapters:true}),
    );
  }
}
