import Phaser from 'phaser';
import { GAME_H, GAME_W } from '../config';
import { has } from '../gfx/art';
import { panel, textStyle, bindMapKeys } from '../gfx/ui';
import { LEVEL_META, isUnlocked } from '../levels';
import { worldInfo } from '../levels/worlds';
import { PART2_WORLDS,PART2_LEVELS,part2StageOpen,part2StageDone,type ChapterStage,type Chapter } from '../levels/chapterNavigation';
import {loadPart2,part2Unlocked,type Part2Progress} from '../world/Part2';
import {pilotArtReady} from './Part2PilotScene';
import { playMusic, playSfx } from '../systems/Audio';
import { isTouchDevice } from '../systems/Touch';
import {stageShardCount} from '../levels/part2Collectibles';
import { ensureWorld } from '../systems/Loader';
import { loadSave, type SaveData } from '../systems/Save';
import { applyColorblind, getSettings, textBoost } from '../systems/Settings';
import { Ambient } from '../systems/Ambient';
import { mapFx } from '../systems/WorldFx';

// Ícones do atlas "map_icons".
const ICON = { locked: 0, open: 1, done: 2, bossLocked: 3, bossDone: 4, iris: 5 };

/**
 * Posição das 4 clareiras em cada mapa de mundo (frações da tela). O prompt pede as clareiras
 * nesses pontos; se a imagem gerada sair diferente, basta ajustar aqui por mundo.
 */
export const DEFAULT_NODES: [number, number][] = [
  [0.13, 0.66],
  [0.37, 0.44],
  [0.62, 0.62],
  [0.86, 0.38],
];
/**
 * Centro das 4 clareiras em cada ilustração (pixels da imagem original 1536x1024),
 * medidos nas imagens geradas. Convertidos para a tela em `imageNodes`.
 */
export const ART_NODES: Record<number, [number, number][]> = {
  1: [[232, 595], [592, 377], [957, 527], [1306, 331]],
  2: [[186, 620], [536, 447], [938, 568], [1300, 410]],
  3: [[215, 623], [568, 458], [940, 580], [1312, 418]],
  4: [[198, 632], [570, 452], [942, 594], [1336, 417]],
  5: [[230, 610], [566, 452], [930, 570], [1312, 410]],
  6: [[214, 617], [566, 435], [930, 592], [1306, 383]],
  7: [[212, 642], [562, 446], [944, 566], [1314, 395]],
  // Centers measured on the actual 1536x1024 Opala illustration (preview 512x341).
  8: [[258, 705], [561, 417], [867, 633], [1275, 363]],
};

/** A ilustração ocupa a largura da tela (1280x853) centralizada na vertical. */
function imageNodes(world: number): [number, number][] | undefined {
  const pts = ART_NODES[world];
  if (!pts) return undefined;
  const s = GAME_W / 1536, top = GAME_H / 2 - (1024 * s) / 2;
  return pts.map(([x, y]) => [(x * s) / GAME_W, (top + y * s) / GAME_H]);
}

// Mapa de um mundo: as 4 fases ligadas por um caminho. ← → escolhe, ENTER joga, ESC volta.
export class WorldMapScene extends Phaser.Scene {
  private save!: SaveData;
  private world = 1;
  private levels:ChapterStage[]=[];
  private chapter:Chapter=1;
  private progress!:Part2Progress;
  private open(l:ChapterStage){return this.chapter===2?part2StageOpen(this.progress,l.world,l.stage):isUnlocked(l.index,this.save.completed);}
  private done(l:ChapterStage){return this.chapter===2?part2StageDone(this.progress,l.world,l.stage):this.save.completed.includes(l.id);}
  private cursor = 0; // índice dentro do mundo (0..3)
  private token!: Phaser.GameObjects.Image | Phaser.GameObjects.Arc;
  private info!: Phaser.GameObjects.Text;
  private markers: (Phaser.GameObjects.Image | Phaser.GameObjects.Arc)[] = [];
  private markerLabels: Phaser.GameObjects.Text[] = [];
  private focusRing!: Phaser.GameObjects.Arc;
  private leaving = false;
  private fx?: Ambient;
  private fxColor = 1;

  constructor() {
    super('WorldMap');
  }

  create(data: { world: number; focus?: number; chapter?:Chapter }) {
    applyColorblind(this);
    this.save = loadSave();
    this.leaving = false;
    this.fx = undefined;
    this.markers = [];
    this.markerLabels = [];
    this.world = data.world;
    this.chapter=this.world>=8?2:1;this.progress=loadPart2();
    if(this.chapter===2&&(!part2Unlocked(this.save)||!part2StageOpen(this.progress,this.world,1))){this.scene.start('Map',{chapter:2});return;}
    this.levels=this.chapter===2?PART2_LEVELS.filter(l=>l.world===this.world):LEVEL_META.filter(l=>l.world===this.world).map(l=>({...l,stage:l.index%4+1,boss:!!l.boss}));
    const focus = this.levels.findIndex((l) => l.index === data.focus);
    const lastOpen = Math.max(0, ...this.levels.map((l, i) => (this.open(l) ? i : 0)));
    this.cursor = focus >= 0 && this.open(this.levels[focus]) ? focus : lastOpen;

    const w=this.chapter===2?PART2_WORLDS.find(w=>w.id===this.world)!:worldInfo(this.world);
    const art = has(this, `w${this.world}_map`);
    const nodes = (art && imageNodes(this.world)) || DEFAULT_NODES;
    const pts = nodes.map(([fx, fy]) => new Phaser.Math.Vector2(fx * GAME_W, fy * GAME_H));

    // fundo: a ilustração do mapa do mundo; sem ela, o cenário do mundo escurecido + caminho desenhado
    if (art) {
      this.add.image(GAME_W / 2, GAME_H / 2, `w${this.world}_map`).setDisplaySize(GAME_W, (GAME_W / 1536) * 1024);
      // água, cachoeiras, névoa e fumaça em movimento por cima da ilustração (abaixo das clareiras)
      this.fx = new Ambient(this, 0);
      if(this.chapter===1)mapFx(this.fx,this.world);
      // quanto mais fases concluídas, mais o mundo "respira" (menos névoa, mais vida)
      const done = this.levels.filter(l=>this.done(l)).length;
      this.fxColor = 0.5 + 0.5 * (done / Math.max(1, this.levels.length));
    } else {
      const bg = `w${this.world}_bg_far`;
      if (has(this, bg)) this.add.image(GAME_W / 2, GAME_H / 2, bg).setDisplaySize((GAME_H / 720) * 2160, GAME_H);
      this.add.rectangle(0, 0, GAME_W, GAME_H, 0x120d1a, 0.35).setOrigin(0);
      const path = this.add.graphics();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let k = 0; k <= 12; k++) path.fillStyle(0xfff3c4, 0.85).fillCircle(Phaser.Math.Linear(a.x, b.x, k / 12), Phaser.Math.Linear(a.y, b.y, k / 12), 4);
      }
    }

    this.add.text(GAME_W / 2, 34, `Mundo ${w.id} · ${w.name}`, textStyle(34, Phaser.Display.Color.IntegerToColor(w.color).rgba)).setOrigin(0.5);

    this.add.text(18,20,'← Mapa',textStyle(22)).setInteractive({useHandCursor:true}).on('pointerdown',()=>this.back());

    // clareiras das fases
    this.levels.forEach((l, i) => {
      const open = this.open(l);
      const done = this.done(l);
      const frame = l.boss ? (done ? ICON.bossDone : open ? ICON.bossLocked : ICON.locked) : done ? ICON.done : open ? ICON.open : ICON.locked;
      const p = pts[i];
      const node = has(this, 'map_icons')
        ? this.add.image(p.x, p.y, 'map_icons', String(frame)).setScale(l.boss ? 0.7 : 0.55)
        : this.add.circle(p.x, p.y, 26, open ? 0xffe9a8 : 0x777777);
      this.markers.push(node);
      if (open && !done && !getSettings().reduceMotion) this.tweens.add({ targets: node, scale: node.scale * 1.08, duration: 700, yoyo: true, repeat: -1 });
      // Stable hit area independent of the icon's visibility and pulsing scale.
      if (open) this.add.zone(p.x,p.y,76,76).setInteractive({useHandCursor:true}).on('pointerdown',()=>{if(!this.leaving&&this.sys.isActive())i===this.cursor?this.play():this.select(i);});

      const got=this.chapter===2?stageShardCount(this.progress.opalShards,l.world,l.stage):(this.save.shards[l.id]??[]).filter(Boolean).length;
      const label = l.boss ? `${l.id}  ♛` : `${l.id}  ◆ ${got}/3${this.chapter===1&&this.save.secrets[l.id] ? ' ✦' : ''}`;
      this.markerLabels.push(this.add.text(p.x, p.y + (this.world===8?36:44), label, textStyle(20, open ? '#ffffff' : '#9a93a8')).setOrigin(0.5, 0));
    });

    const p0 = pts[this.cursor];
    this.focusRing=this.add.circle(p0.x,p0.y,30,0x000000,0).setStrokeStyle(3,0xffefac,1);
    this.token = this.chapter===2&&has(this,'part2_iris_idle')?this.add.image(p0.x,p0.y-34,'part2_iris_idle','0').setOrigin(.5,1).setDisplaySize(65*this.textures.getFrame('part2_iris_idle','0').width/this.textures.getFrame('part2_iris_idle','0').height,65):has(this, 'map_icons')
      ? this.add.image(p0.x, p0.y - 34, 'map_icons', String(ICON.iris)).setOrigin(0.5, 1).setScale(0.6)
      : this.add.circle(p0.x, p0.y - 34, 16, 0xb06cf0);
    this.token.setInteractive({useHandCursor:true}).on('pointerdown',()=>this.play());
    this.bob();

    // Painel e instruções ficam dentro da área segura do mapa, sem escapar da ilustração.
    const panelY = GAME_H - 77;
    panel(this, GAME_W / 2, panelY, 900, 118);
    this.info = this.add.text(GAME_W / 2, panelY + 5, '', { ...textStyle(24, '#3b2252'), align: 'center', wordWrap: { width: 810, useAdvancedWrap: true } }).setOrigin(0.5).setStroke('#ffffff', 4);
    this.add.text(GAME_W / 2, panelY + 39, isTouchDevice() ? 'toque para selecionar · toque novamente para jogar' : '← → fase  ·  ENTER jogar  ·  ESC voltar', textStyle(22, '#3b2252')).setOrigin(0.5).setStroke('#ffffff', 2);

    const step = (d: number) => {
      if(this.leaving||!this.sys.isActive())return;
      const n = this.cursor + d;
      if (n >= 0 && n < this.levels.length && this.open(this.levels[n])) this.select(n);
    };
    const prev=()=>step(-1),next=()=>step(1),confirm=()=>this.play();
    bindMapKeys(this,{LEFT:prev,A:prev,UP:prev,W:prev,RIGHT:next,D:next,DOWN:next,S:next,ENTER:confirm,SPACE:confirm,Z:confirm,X:confirm,J:confirm,ESC:()=>this.back()});
    const pad=(_p: Phaser.Input.Gamepad.Gamepad,b:Phaser.Input.Gamepad.Button)=>{
      if(this.leaving||!this.sys.isActive())return;
      if (b.index === 14) step(-1);
      else if (b.index === 15) step(1);
      else if (b.index === 0) this.play();
      else if (b.index === 1) this.back();
    };
    this.input.gamepad?.on('down',pad);
    this.events.once('shutdown',()=>this.input.gamepad?.off('down',pad));

    this.pts = pts;
    this.select(this.cursor, true);
    this.cameras.main.fadeIn(400);
    playMusic(this,this.chapter===2?'map_part2':'map');
  }

  private pts: Phaser.Math.Vector2[] = [];

  update(_time: number, delta: number) {
    this.fx?.update(delta / 1000, 0, this.fxColor);
  }

  private bob() {
    if(!getSettings().reduceMotion)this.tweens.add({ targets: this.token, y: '-=8', duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  private select(i: number, instant = false) {
    if (!instant) playSfx(this, 'menu_move');
    this.cursor = i;
    // A clareira já faz parte da arte; não sobrepor o ícone de fase ao token da Íris.
    this.markers.forEach((marker, index) => marker.setVisible(index !== i));
    this.markerLabels.forEach((label, index) => label.setVisible(index !== i));
    const l = this.levels[i];
    const size=Math.round(24*textBoost());
    this.info.setFontSize(size).setText(`${l.id} · ${l.name} · ${this.done(l)?'Restaurada':'Aberta'}`);
    // Recalcular a partir do tamanho preferido a cada seleção, sem herdar o tamanho anterior.
    if(this.info.height>56)this.info.setFontSize(Math.max(19,Math.floor(size*.82)));
    const p = this.pts[i];
    this.focusRing.setPosition(p.x,p.y);
    this.tweens.killTweensOf(this.token);
    this.tweens.add({ targets: this.token, x: p.x, y: p.y - 34, duration: instant || getSettings().reduceMotion ? 0 : 400, ease: 'Sine.InOut', onComplete: () => this.bob() });
  }

  private play() {
    const l = this.levels[this.cursor];
    if (this.leaving || !this.sys.isActive() || !l || !this.open(l)) return;
    this.leaving = true;
    playSfx(this, 'menu_select', 0);
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(320, () => ensureWorld(this,l.world,()=>{if(this.chapter===2){if(!pilotArtReady(this,l.world)){this.scene.restart({world:l.world,focus:l.index,chapter:2});return;}this.scene.start('Part2Pilot',{world:l.world,stage:l.stage});}else this.scene.start('Game',{level:l.index});}));
  }

  private back() {
    if (this.leaving||!this.sys.isActive()) return;
    this.leaving = true;
    this.cameras.main.fadeOut(250);
    this.time.delayedCall(270, () => this.scene.start('Map', { focus: this.levels[this.cursor].index,chapter:this.chapter }));
  }
}
