import Phaser from 'phaser';
import { applyColorblind, getSettings } from '../systems/Settings';
import { GAME_H, GAME_W } from '../config';
import { has } from '../gfx/art';
import { panel, textStyle } from '../gfx/ui';
import { LEVEL_META, isUnlocked } from '../levels';
import { WORLDS } from '../levels/worlds';
import { playMusic, playSfx } from '../systems/Audio';
import { isTouchDevice } from '../systems/Touch';
import { PENNANTS } from '../story/pennants';
import {stageShardCount} from '../levels/part2Collectibles';
import { ensureWorld } from '../systems/Loader';
import { loadSave, type SaveData } from '../systems/Save';
import { Ambient } from '../systems/Ambient';
import { PART2_WORLDS, PART2_LEVELS, part2StageOpen, part2StageDone, part2WorldDone, type ChapterStage, type Chapter } from '../levels/chapterNavigation';
import { loadPart2, part2Unlocked, type Part2Progress } from '../world/Part2';
import { pilotArtReady } from './Part2PilotScene';
import { overviewFx } from '../systems/WorldFx';

// Ícones do atlas "map_icons".
const ICON = { locked: 0, open: 1, done: 2, bossLocked: 3, bossDone: 4, iris: 5, flag: 6, dots: 7, shard: 8 };

// Mapa-múndi: cada mundo é uma clareira do mapa; embaixo, um resumo das fases do mundo.
// ← → escolhe o mundo, ENTER abre o mapa daquele mundo (onde se escolhe a fase).
export class MapScene extends Phaser.Scene {
  private save!: SaveData;
  private cursor = 0;
  private chapter:Chapter=1;
  private progress!:Part2Progress;
  private levels:ChapterStage[]=[];
  private leaving=false;
  private get worlds(){return this.chapter===2?PART2_WORLDS:WORLDS;}
  private open(l:ChapterStage){return this.chapter===2?part2StageOpen(this.progress,l.world,l.stage):isUnlocked(l.index,this.save.completed);}
  private done(l:ChapterStage){return this.chapter===2?part2StageDone(this.progress,l.world,l.stage):this.save.completed.includes(l.id);}
  private meta(index:number){return this.levels.find(l=>l.index===index)!;}
  private info(world:number){return this.worlds.find(w=>w.id===world)!;}
  private token!: Phaser.GameObjects.Image | Phaser.GameObjects.Arc;
  private cards!: Phaser.GameObjects.Container;
  private title!: Phaser.GameObjects.Text;
  private fx?: Ambient;

  constructor() {
    super('Map');
  }

  create(data: { focus?: number; chapter?:Chapter } = {}) {
    applyColorblind(this);
    this.save = loadSave();
    this.chapter=data.chapter===2&&part2Unlocked(this.save)?2:1;
    this.progress=loadPart2();this.leaving=false;
    this.levels=this.chapter===2?PART2_LEVELS:LEVEL_META.map(l=>({...l,stage:l.index%4+1,boss:!!l.boss}));
    const unlocked=this.levels.filter(l=>this.open(l)).map(l=>l.index);
    const preferred=data.focus??(this.chapter===2?Math.max(...unlocked):this.save.level);
    this.cursor=unlocked.includes(preferred)?preferred:Math.max(...unlocked);

    this.fx = undefined;
    const mapKey=this.chapter===2?'world_map_part2':'world_map';
    if (has(this, mapKey)) {
      this.add.image(GAME_W / 2, GAME_H / 2, mapKey).setDisplaySize(GAME_W, (GAME_W / 1536) * 1024);
      this.fx = new Ambient(this, 0);
      if(this.chapter===1)overviewFx(this.fx);
    } else this.add.rectangle(0, 0, GAME_W, GAME_H, 0x6a8ad8).setOrigin(0);

    // clareiras dos mundos
    for (const w of this.worlds) {
      const levels = this.levels.filter((l) => l.world === w.id);
      const open = levels.length > 0 && this.open(levels[0]);
      const done = this.chapter===2?part2WorldDone(this.progress,w.id):levels.length > 0 && levels.every(l=>this.done(l));
      const frame = done ? ICON.done : open ? ICON.open : ICON.locked;
      const icon = this.icon(w.map.x, w.map.y, frame, 0.55);
      if (open) {
        icon.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.enterWorld(this.firstOpenOf(w.id)));
        if (!done && !getSettings().reduceMotion) this.tweens.add({ targets: icon, scale: icon.scale * 1.08, duration: 700, yoyo: true, repeat: -1 });
      }
    }

    const start = this.info(this.meta(this.cursor).world).map;
    this.token = this.chapter===2&&has(this,'part2_iris_idle')?this.add.image(start.x,start.y-30,'part2_iris_idle','0').setOrigin(.5,1).setDisplaySize(65*this.textures.getFrame('part2_iris_idle','0').width/this.textures.getFrame('part2_iris_idle','0').height,65):has(this, 'map_icons')
      ? this.add.image(start.x, start.y - 30, 'map_icons', String(ICON.iris)).setOrigin(0.5, 1).setScale(0.6)
      : this.add.circle(start.x, start.y - 30, 16, 0xb06cf0);
    if(!getSettings().reduceMotion)this.tweens.add({ targets: this.token, y: '-=8', duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    panel(this, GAME_W / 2, GAME_H - 105, 1100, 190);
    this.title = this.add.text(GAME_W / 2, GAME_H - 178, '', textStyle(30)).setOrigin(0.5);
    this.cards = this.add.container(0, 0);
    if (!isTouchDevice()) this.add.text(GAME_W - 16, 16, '← → mundo · ENTER entrar · ESC partes', textStyle(22)).setOrigin(1, 0);

    // galeria das bandeirolas (tecla B ou botão)
    const gal = this.add.text(16, 16, this.chapter===2?`Memórias ${this.progress.completedWorlds.length}/7`:`🏳️‍🌈 Bandeirolas ${PENNANTS.filter((p) => this.save.learned[`p:${p.id}`]).length}/${PENNANTS.length}`, textStyle(24)).setOrigin(0, 0).setInteractive({ useHandCursor: true });
    const openGallery = () => {
      playSfx(this, 'menu_select', 0);
      this.scene.sleep();
      this.scene.launch('PennantGallery',{chapter:this.chapter});
    };
    gal.on('pointerdown', openGallery);
    this.input.keyboard!.on('keydown-B', openGallery);

    this.add.text(GAME_W/2,26,this.chapter===2?'PRISMA II · Além do Espectro':'PRISMA I',textStyle(24)).setOrigin(.5).setInteractive({useHandCursor:true}).on('pointerdown',()=>this.scene.start('Title',{chapters:true}));
    const kb = this.input.keyboard!;
    const step = (d: number) => {
      // pula de mundo em mundo (só os liberados)
      const w = this.meta(this.cursor).world + d;
      const first = this.levels.find((l) => l.world === w);
      if (first && this.open(first)) this.select(this.firstOpenOf(w));
    };
    kb.on('keydown-LEFT', () => step(-1));
    kb.on('keydown-A', () => step(-1));
    kb.on('keydown-RIGHT', () => step(1));
    kb.on('keydown-D', () => step(1));
    for (const k of ['ENTER', 'SPACE', 'Z', 'X', 'J']) kb.on(`keydown-${k}`, () => this.play());
    kb.on('keydown-ESC', () => {if(!this.leaving)this.scene.start('Title',{chapters:true});});
    const pad=(_p: Phaser.Input.Gamepad.Gamepad,b:Phaser.Input.Gamepad.Button)=>{
      if (b.index === 14) step(-1);
      else if (b.index === 15) step(1);
      else if (b.index === 0) this.play();
      else if(b.index===1&&!this.leaving)this.scene.start('Title',{chapters:true});
    };
    this.input.gamepad?.on('down',pad);
    this.events.once('shutdown',()=>this.input.gamepad?.off('down',pad));

    this.select(this.cursor, true);
    this.cameras.main.fadeIn(400);
    playMusic(this,this.chapter===2?'map_part2':'map');
  }

  update(_time: number, delta: number) {
    this.fx?.update(delta / 1000);
  }

  private icon(x: number, y: number, frame: number, scale: number) {
    return has(this, 'map_icons')
      ? this.add.image(x, y, 'map_icons', String(frame)).setScale(scale)
      : this.add.circle(x, y, 26, frame === ICON.locked ? 0x777777 : 0xffe9a8);
  }

  private firstOpenOf(world: number) {
    const levels = this.levels.filter((l) => l.world === world);
    return (levels.find((l) => !this.done(l)) ?? levels[0]).index;
  }

  private select(index: number, instant = false) {
    if (!instant) playSfx(this, 'menu_move');
    this.cursor = index;
    const meta = this.meta(index);
    const w = this.info(meta.world);
    this.title.setText(`Mundo ${w.id} · ${w.name}`).setColor(Phaser.Display.Color.IntegerToColor(w.color).rgba);
    this.tweens.killTweensOf(this.token);
    this.tweens.add({
      targets: this.token,
      x: w.map.x,
      y: w.map.y - 30,
      duration: instant || getSettings().reduceMotion ? 0 : 450,
      ease: 'Sine.InOut',
      onComplete: () => {if(!getSettings().reduceMotion)this.tweens.add({ targets: this.token, y: '-=8', duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });},
    });
    this.drawCards(meta.world);
  }

  /** Cartões das fases do mundo: estado, fragmentos e destaque na fase escolhida. */
  private drawCards(world: number) {
    this.cards.removeAll(true);
    const levels = this.levels.filter((l) => l.world === world);
    const cw = 240, gap = 20;
    const x0 = GAME_W / 2 - ((levels.length - 1) * (cw + gap)) / 2;
    levels.forEach((l, i) => {
      const x = x0 + i * (cw + gap), y = GAME_H - 92;
      const open = this.open(l);
      const done = this.done(l);
      const selected = l.index === this.cursor;
      const bg = this.add.rectangle(x, y, cw, 92, selected ? 0xffe9a8 : 0x3b2252, selected ? 0.95 : 0.75).setStrokeStyle(selected ? 5 : 2, 0xffffff);
      const frame = l.boss ? (done ? ICON.bossDone : ICON.bossLocked) : done ? ICON.done : open ? ICON.open : ICON.locked;
      const icon = this.icon(x - cw / 2 + 40, y, open || done ? frame : ICON.locked, 0.38);
      const color = selected ? '#3b2252' : '#ffffff';
      // Reserva a largura interna do cartão para o título, sem invadir o vizinho.
      const textX = x - cw / 2 + 76;
      const maxTextWidth = cw - 86;
      const name = this.add.text(textX, y - 35, `${l.id} · ${done?'Restaurada':open?'Aberta':'Bloqueada'}\n${l.name}`, {
        ...textStyle(17, color),
        strokeThickness: selected ? 0 : 4,
        lineSpacing: 2,
        wordWrap: { width: maxTextWidth, useAdvancedWrap: true },
      });
      // Títulos longos cabem sem quebrar a faixa inferior de fragmentos.
      if (name.height > 51 || name.width > maxTextWidth) {
        name.setFontSize(15);
        name.setWordWrapWidth(maxTextWidth, true);
      }
      const items: Phaser.GameObjects.GameObject[] = [bg, icon, name];
      if (!l.boss && open) {
        const got=this.chapter===2?stageShardCount(this.progress.opalShards,l.world,l.stage):(this.save.shards[l.id]??[]).filter(Boolean).length;
        items.push(this.add.text(x - cw / 2 + 76, y + 18, `◆ ${got}/3${this.chapter===1&&this.save.secrets[l.id] ? '  ✦' : ''}`, { ...textStyle(20, selected ? '#7a3cc0' : '#c9b6ff'), strokeThickness: selected ? 0 : 3 }));
      }
      if (open) bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.enterWorld(l.index));
      this.cards.add(items);
    });
  }

  /** ENTER: abre o mapa do mundo selecionado, com o cursor na fase escolhida. */
  private play() {
    this.enterWorld(this.cursor);
  }

  private enterWorld(focus: number) {
    if(this.leaving||!this.open(this.meta(focus)))return;
    this.leaving=true;
    this.input.keyboard!.removeAllListeners();
    playSfx(this, 'menu_select', 0);
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(320, () => ensureWorld(this,this.meta(focus).world,()=>{if(this.chapter===2&&!pilotArtReady(this,this.meta(focus).world)){this.leaving=false;this.scene.restart({chapter:2,focus});return;}this.scene.start('WorldMap',{world:this.meta(focus).world,focus,chapter:this.chapter});}));
  }
}
