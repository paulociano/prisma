import Phaser from 'phaser';
import { applyColorblind } from '../systems/Settings';
import { TouchControls } from '../systems/Touch';
import { GAME_W, GAME_H } from '../config';
import { F, has } from '../gfx/art';
import type { HudState, GameScene } from './GameScene';
import type { Part2PilotScene } from './Part2PilotScene';
import type { LevelData } from '../levels/LevelBuilder';

const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

interface Result {
  coins: number;
  shards: number;
  restored: number;
  enemies: number;
  boss: boolean;
  worldDone: number;
  wardrobeReward?:string;
  worldName: string;
  nextWorld: string;
  nextLevel?: string;
}

// Interface por cima do jogo: corações, faíscas, fragmentos e a tela de fase concluída.
export class HudScene extends Phaser.Scene {
  private hearts: Phaser.GameObjects.Image[] = [];
  private coinText!: Phaser.GameObjects.Text;
  private heartProgressText!: Phaser.GameObjects.Text;
  private shardLabel!: Phaser.GameObjects.Text;
  private shardIcons: Phaser.GameObjects.Image[] = [];
  private overlay?: Phaser.GameObjects.Container;
  private touch?: TouchControls;

  constructor() {
    super('Hud');
  }

  private art = false;
  private part2=false;
  private routeText?:Phaser.GameObjects.Text;
  private lastBoss='';
  private resultShown=false;
  private resultReady=false;

  /** Ícone do atlas "hud" (ou textura provisória). */
  private icon(x: number, y: number, frame: number, placeholder: string) {
    return this.art ? this.add.image(x, y, 'hud', String(frame)).setScale(0.5) : this.add.image(x, y, placeholder);
  }

  private setIcon(img: Phaser.GameObjects.Image, frame: number, placeholder: string) {
    if (this.art) img.setFrame(String(frame));
    else img.setTexture(placeholder);
  }

  update() {
    this.touch?.update();
    if(this.part2)this.refreshPart2();
  }

  create(data:{part2?:boolean}={}) {
    applyColorblind(this);
    this.touch = new TouchControls(this);
    // a instância da cena é reaproveitada ao reiniciar: começa as listas do zero
    this.hearts = [];
    this.shardIcons = [];
    this.overlay = undefined;
    this.bossUi = undefined;
    this.art = has(this, 'hud');
    this.part2=!!data.part2;this.lastBoss='';this.resultShown=false;this.resultReady=false;this.routeText=undefined;
    if (this.art) this.add.image(48, 56, 'hud', String(F.hud.iris)).setScale(0.7);
    const hx = this.art ? 96 : 40;
    for (let i = 0; i < 3; i++) this.hearts.push(this.icon(hx + i * 46, 40, F.hud.heart, 'heart'));

    if(this.part2){
      this.shardIcons.push(this.icon(GAME_W-84,44,F.hud.shardEmpty,'shard'));
      this.shardLabel=this.add.text(GAME_W-84,84,'Fragmento: 0/1',this.style(17)).setOrigin(.5);
      this.routeText=this.add.text(GAME_W/2,105,'', {...this.style(19),align:'center',wordWrap:{width:760}}).setOrigin(.5,0);
      const s=(this.scene.get('Part2Pilot') as Part2PilotScene).status;
      this.coinText=this.add.text(hx,88,'',this.style(22)).setOrigin(0,.5);
      this.showTitle({id:s.world+'-'+s.stage,name:s.name});
      const pilot=this.scene.get('Part2Pilot');pilot.events.on('toast',this.toast,this);this.events.once('shutdown',()=>pilot.events.off('toast',this.toast,this));
      return;
    }
    const coin = this.icon(hx, 88, F.hud.coin, 'coin');
    if (!this.art) coin.setTint(0xffd93d);
    this.coinText = this.add.text(hx + 26, 88, '0', this.style(26)).setOrigin(0, 0.5);
    // Progresso para vida extra: pictograma do coração do atlas HUD, sem legenda extensa.
    this.icon(hx + 122, 88, F.hud.heart, 'heart').setScale(0.35);
    this.heartProgressText = this.add.text(hx + 146, 88, '0/50', this.style(22)).setOrigin(0, 0.5);

    for (let i = 0; i < 3; i++) this.shardIcons.push(this.icon(GAME_W - 130 + i * 46, 44, F.hud.shardEmpty, 'shard'));
    this.shardLabel = this.add.text(GAME_W - 84, 84, 'Fragmentos: 0/3', this.style(17)).setOrigin(0.5);

    const game = this.scene.get('Game');
    game.events.on('hud', this.refresh, this);
    game.events.on('level-start', this.showTitle, this);
    game.events.on('level-complete', this.showComplete, this);
    game.events.on('boss-hp', this.bossBar, this);
    game.events.on('toast', this.toast, this);
    // se o HUD for reiniciado, não deixa ouvintes duplicados na cena do jogo
    this.events.once('shutdown', () => {
      for (const ev of ['hud', 'level-start', 'level-complete', 'boss-hp', 'toast']) game.events.off(ev, undefined, this);
    });
  }

  private bossUi?: Phaser.GameObjects.Container;

  /** Nome e "pedras de vida" do chefão no topo da tela; null esconde. */
  private bossBar(b: { name: string; hp: number; max: number } | null) {
    this.bossUi?.destroy();
    this.bossUi = undefined;
    if (!b) return;
    const items: Phaser.GameObjects.GameObject[] = [this.add.text(GAME_W / 2, 30, b.name, this.style(26)).setOrigin(0.5)];
    for (let i = 0; i < b.max; i++) {
      const x = GAME_W / 2 + (i - (b.max - 1) / 2) * 44;
      items.push(this.add.rectangle(x, 68, 34, 16, i < b.hp ? 0xc9c9d4 : 0x3a2f4a).setStrokeStyle(3, 0x24133a));
    }
    this.bossUi = this.add.container(0, 0, items);
  }

  private lastToast?: Phaser.GameObjects.Text;

  private toast(text: string) {
    this.lastToast?.destroy(); // um aviso por vez
    const isAbility = text.startsWith('Novo poder:') || text.startsWith('Escudo de Ás:');
    const t =this.add.text(GAME_W / 2, GAME_H * 0.42, text, { ...this.style(34), align: 'center', color: '#ffd93d' }).setOrigin(0.5).setScale(0.6).setAlpha(0);
    this.tweens.chain({
      targets: t,
      tweens: [
        { alpha: 1, scale: 1, duration: 350, ease: 'Back.Out' },
        { alpha: 0, y: t.y - 30, duration: 500, delay: isAbility ? 4500 : 1800 },
      ],
      onComplete: () => t.destroy(),
    });
    this.lastToast = t;
  }

  private style(size: number): Phaser.Types.GameObjects.Text.TextStyle {
    return { fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color: '#ffffff', stroke: '#3b2252', strokeThickness: 6 };
  }

  private refresh(s: HudState) {
    const hx = this.art ? 96 : 40;
    while (this.hearts.length < s.maxHp) this.hearts.push(this.icon(hx + this.hearts.length * 46, 40, F.hud.heart, 'heart'));
    this.hearts.forEach((h, i) => (i < s.hp ? this.setIcon(h, F.hud.heart, 'heart') : this.setIcon(h, F.hud.heartEmpty, 'heart_empty')));
    // faíscas da fase e o progresso até o próximo coração (a cada 50)
    this.coinText.setText(String(s.coins));
    this.heartProgressText.setText(`${s.coinBank}/50`);
    this.shardLabel.setVisible(s.showShards).setText(`Fragmentos: ${s.shards.filter(Boolean).length}/3`);
    this.shardIcons.forEach((icon, i) => {
      icon.setVisible(s.showShards);
      if (this.art) icon.setFrame(String(s.shards[i] ? F.hud.shard : F.hud.shardEmpty));
      else icon.setTint(s.shards[i] ? 0xffffff : 0x3a2f4a).setAlpha(s.shards[i] ? 1 : 0.7);
    });
  }

  private showTitle(l: Pick<LevelData,'id'|'name'>) {
    this.overlay?.destroy();
    this.overlay = undefined;
    this.bossBar(null);
    const t = this.add.text(GAME_W / 2, GAME_H * 0.3, `${l.id}  ·  ${l.name}`, this.style(44)).setOrigin(0.5).setAlpha(0);
    this.tweens.chain({
      targets: t,
      tweens: [
        { alpha: 1, y: GAME_H * 0.28, duration: 500 },
        { alpha: 0, duration: 600, delay: 1600 },
      ],
      onComplete: () => t.destroy(),
    });
  }

  private refreshPart2(){
    const pilot=this.scene.get('Part2Pilot') as Part2PilotScene,s=pilot.status,hx=this.art?96:40;
    while(this.hearts.length<s.maxHp)this.hearts.push(this.icon(hx+this.hearts.length*46,40,F.hud.heart,'heart'));
    this.hearts.forEach((h,i)=>this.setIcon(h,i<s.hp?F.hud.heart:F.hud.heartEmpty,i<s.hp?'heart':'heart_empty'));
    this.coinText.setText(s.coinTotal?'Faíscas: '+s.coins+'/'+s.coinTotal+' · Cristais: '+s.shards+'/'+s.shardTotal:s.crown?'':(s.requiredRestored===0?'Restaurados: '+s.restored+'/'+s.total+' (opcional)':'Restaurados: '+s.restored+'/'+s.requiredRestored+(s.requiredRestored<s.total?' (mín.)':'')));
    const visible=s.fragment!==undefined;
    this.shardLabel.setVisible(visible).setText('Fragmento: '+(s.fragment??0)+'/1');
    for(const icon of this.shardIcons){icon.setVisible(visible);this.setIcon(icon,s.fragment?F.hud.shard:F.hud.shardEmpty,'shard');if(!this.art)icon.setAlpha(s.fragment?1:.35);}
    const bossName=s.world===14?'A Dissonância':s.world===13?'Devorador do Eclipse':s.world===8?'Coroa da Geada':s.world===9?'Coração da Fornalha':s.world===10?'Flor do Silêncio':s.world===11?'Leviatã das Correntes':'Soberano dos Reflexos';
    const key=s.crown?bossName+':'+s.crown.hp:'';
    if(key!==this.lastBoss){this.lastBoss=key;this.bossBar(s.crown?{name:bossName,hp:s.crown.hp,max:s.world===14?10:s.world===13||s.world===9||s.world===11||s.world===12?8:6}:null);}
    this.routeText?.setText((s.relays&&(!s.routeMode||s.routeMode==='mechanism')?'Restauração '+s.lit+'/'+s.relays+' · ':'')+(s.requiredRestored?'Criaturas '+Math.min(s.restored,s.requiredRestored)+'/'+s.requiredRestored+' · ':'')+s.guidance+(s.heat===undefined?'':' · Calor '+Math.round(s.heat)+'%')).setVisible(!s.busy&&!s.complete);
    if(s.complete&&!this.resultShown){
      this.resultShown=true;this.touch?.setVisible(false);
      const bg=this.add.rectangle(GAME_W/2,GAME_H/2,600,300,0x2a1840,.85).setStrokeStyle(4,0xffffff,.8);
      const title=this.add.text(GAME_W/2,GAME_H/2-90,s.stage===4?(s.earned?(s.world===14?'Espectro restaurado!':'Mundo '+s.world+' restaurado!'):'Criatura restaurada!'):'A cor voltou!',this.style(40)).setOrigin(.5);
      const memory=['Transformação','Equilíbrio','Autenticidade','Liberdade','Singularidade','Coragem','Harmonia'][s.world-8];
      const lines=s.stage===4?[s.earned?'Memória conquistada: '+memory:s.finaleReady?'Consulte as Memórias do Espectro.':'Encerramento definitivo pendente.',s.saved?'Progresso salvo.':s.finaleReady?'Não foi possível salvar.':'Mundo não concluído: conteúdo incompleto.']:[...(s.coinTotal?[`Faíscas: ${s.coins} / ${s.coinTotal} · Cristais de luz: ${s.shards} / ${s.shardTotal}`]:[`Fragmentos: ${s.fragment??0} / 1`]),`Desbotados restaurados: ${s.restored} / ${s.total}`,s.saved?'Progresso salvo.':'Não foi possível salvar.'];
      const body=this.add.text(GAME_W/2,GAME_H/2+5,lines.join('\n'),{...this.style(24),align:'center',lineSpacing:8}).setOrigin(.5);
      const canContinue=s.stage<4&&s.saved;
      const primary=this.add.text(GAME_W/2+(canContinue?-125:0),GAME_H/2+110,canContinue?'Próxima fase ▶':s.stage===4&&s.saved&&s.finaleReady?'Continuar história ▶':'Voltar ao mapa',this.style(22)).setOrigin(.5);
      const secondary=canContinue?this.add.text(GAME_W/2+125,GAME_H/2+110,'Mapa regional',this.style(22)).setOrigin(.5):undefined;
      this.overlay=this.add.container(0,0,[bg,title,body,primary,...(secondary?[secondary]:[])]).setAlpha(0).setDepth(1000);
      this.tweens.add({targets:this.overlay,alpha:1,duration:500,delay:600});
      this.time.delayedCall(1100,()=>{
        this.resultReady=true;
        let left=false;
        const back=()=>{if(left)return;left=true;this.resultReady=false;pilot.leave();};
        const next=()=>{if(left)return;left=true;this.resultReady=false;if(canContinue)pilot.nextStage();else pilot.leave();};
        primary.setInteractive({useHandCursor:true}).once('pointerdown',next);
        secondary?.setInteractive({useHandCursor:true}).once('pointerdown',back);
        this.input.keyboard!.once('keydown-ENTER',next);
        this.input.keyboard!.once('keydown-ESC',back);
        this.input.keyboard!.once('keydown-SPACE',next);
        this.input.gamepad?.once('down',next);
        this.events.once('shutdown',()=>{this.input.keyboard?.off('keydown-ENTER',next);this.input.keyboard?.off('keydown-ESC',back);this.input.keyboard?.off('keydown-SPACE',next);this.input.gamepad?.off('down',next);});
      });
    }
  }

  private showComplete(r: Result) {
    if(this.resultShown)return;
    this.resultShown=true;
    this.touch?.setVisible(false);
    const bg = this.add.rectangle(GAME_W / 2, GAME_H / 2, 660, 300, 0x2a1840, 0.85).setStrokeStyle(4, 0xffffff, 0.8);
    const titleText = r.worldDone ? `Mundo ${r.worldDone} restaurado!` : 'A cor voltou!';
    const title = this.add.text(GAME_W / 2, GAME_H / 2 - 90, titleText, this.style(48)).setOrigin(0.5);
    const lines = r.boss
      ? [`A cor voltou ao ${r.worldName}!`, ...(r.wardrobeReward?['Item conquistado: '+r.wardrobeReward]:[]), `Próximo destino: ${r.nextWorld}`]
      : [`Faíscas: ${r.coins}`, `Fragmentos: ${r.shards} / 3`, `Desbotados restaurados: ${r.restored} / ${r.enemies}`];
    const body = this.add.text(GAME_W / 2, GAME_H / 2 + 5, lines.join('\n'), { ...this.style(26), align: 'center', lineSpacing: 8 }).setOrigin(0.5);
    const game=this.scene.get('Game') as GameScene;
    const primary=this.add.text(GAME_W/2+(r.nextLevel?-145:0),GAME_H/2+104,r.nextLevel?'Próxima fase · '+r.nextLevel+' ▶':r.boss?'Continuar história ▶':'Voltar ao mapa',this.style(22)).setOrigin(.5);
    const secondary=r.nextLevel?this.add.text(GAME_W/2+175,GAME_H/2+104,'Mapa regional',this.style(22)).setOrigin(.5):undefined;
    this.overlay=this.add.container(0,0,[bg,title,body,primary,...(secondary?[secondary]:[])]).setAlpha(0).setDepth(1000);
    this.tweens.add({targets:this.overlay,alpha:1,duration:500,delay:600});
    this.time.delayedCall(1100,()=>{
      this.resultReady=true;
      const act=(back:boolean)=>{if(!this.resultReady)return;this.resultReady=false;if(back)game.toMap();else game.continueCompleted();};
      const next=()=>act(false),back=()=>act(true);
      primary.setInteractive({useHandCursor:true}).on('pointerdown',next);
      secondary?.setInteractive({useHandCursor:true}).on('pointerdown',back);
      this.input.keyboard!.once('keydown-ENTER',next);
      this.input.keyboard!.once('keydown-SPACE',next);
      this.input.keyboard!.once('keydown-ESC',back);
      const pad=(_p:Phaser.Input.Gamepad.Gamepad,b:Phaser.Input.Gamepad.Button)=>{if(b.index===0)next();else if(b.index===1)back();};
      this.input.gamepad?.on('down',pad);
      this.events.once('shutdown',()=>{this.input.keyboard?.off('keydown-ENTER',next);this.input.keyboard?.off('keydown-SPACE',next);this.input.keyboard?.off('keydown-ESC',back);this.input.gamepad?.off('down',pad);});
    });
  }
}
