import Phaser from 'phaser';
import { playSfx } from '../systems/Audio';
import { has } from './art';
import { getSettings, textBoost } from '../systems/Settings';

export const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

// Frames do atlas "ui_panels" (ordem dos recortes no pipeline).
export const UI = { bubble: 0, frame: 1, panel: 2, button: 3, buttonHover: 4, buttonDown: 5, toggleOff: 6, toggleOn: 7, slider: 8, box: 9, boxChecked: 10, arrow: 11 };

export function textStyle(size: number, color = '#ffffff'): Phaser.Types.GameObjects.Text.TextStyle {
  return { fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color, stroke: '#3b2252', strokeThickness: Math.max(3, size / 5) };
}

/**
 * Painel esticável (nine-slice) do kit de interface. Os frames estão em 2x,
 * por isso o painel é criado com o dobro do tamanho e exibido em escala 0.5.
 */
export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, frame = UI.panel) {
  if (!has(scene, 'ui_panels')) {
    return scene.add.rectangle(x, y, w, h, 0x2a1840, 0.9).setStrokeStyle(4, 0xffffff, 0.8);
  }
  const f = scene.textures.getFrame('ui_panels', String(frame));
  const slice = Math.floor(Math.min(f.width, f.height) * 0.3);
  return scene.add.nineslice(x, y, 'ui_panels', String(frame), w * 2, h * 2, slice, slice, slice, slice).setScale(0.5);
}

export interface Button {
  root: Phaser.GameObjects.Container;
  setFocus(on: boolean): void;
  press(): void;
}

/** Botão com estados normal / em foco / apertado; responde a clique e toque. */
export function button(scene: Phaser.Scene, x: number, y: number, w: number, label: string, onPress: () => void): Button {
  const h = 64;
  const art = has(scene, 'ui_panels');
  const bg = panel(scene, 0, 0, w, h, UI.button);
  const size = Math.round(28 * textBoost());
  const text = scene.add.text(0, -2, label, textStyle(size)).setOrigin(0.5);
  if(text.width>w-36)text.setFontSize(Math.max(18,Math.floor(size*(w-36)/text.width)));
  // Keep the text at child index 1 for existing dynamic labels.
  const focusMark=scene.add.text(-w/2+18,-2,'›',{...textStyle(28,'#fff1a8'),strokeThickness:2}).setOrigin(.5).setVisible(false);
  const root = scene.add.container(x, y, [bg, text, focusMark]).setSize(w, h).setInteractive({ useHandCursor: true });
  const setFrame = (frame: number) => {
    if (art) (bg as Phaser.GameObjects.NineSlice).setFrame(String(frame));
  };
  let pressing = false, focused=false, managed=false;
  const b: Button = {
    root,
    setFocus(on) {
      focused=on;root.setData('menuFocused',on);
      focusMark.setVisible(on);text.setColor(on?'#fff5c9':'#ffffff');
      if(!pressing)setFrame(on ? UI.buttonHover : UI.button);
      // Keep an accessible, persistent shape cue without a rectangular overlay.
    },
    press() {
      if (pressing || !root.active || !scene.sys.isActive()) return;
      pressing = true;
      playSfx(scene, 'menu_select', 0);
      setFrame(UI.buttonDown);
      const finish=()=>{pressing=false;if(!scene.sys.isActive()||!root.active)return;root.setScale(1);setFrame(focused?UI.buttonHover:UI.button);onPress();};
      if(getSettings().reduceMotion)scene.time.delayedCall(120,finish);
      else scene.tweens.add({ targets: root, scale: 0.97, duration: 60, yoyo: true, onComplete: finish });
    },
  };
  root.on('menu-managed',()=>{managed=true;});
  root.on('pointerover', () => {if(!managed)b.setFocus(true);});
  root.on('pointerout', () => {if(!managed)b.setFocus(false);});
  root.on('pointerdown', () => b.press());
  return b;
}

// Native input may still be queued across a scene restart. Consume each DOM event once.
const consumedMenuKeys=new WeakSet<KeyboardEvent>();

export function acceptMenuKey(scene:Phaser.Scene,event:KeyboardEvent):boolean{
  if(event.repeat||!scene.sys.isActive()||consumedMenuKeys.has(event))return false;
  consumedMenuKeys.add(event);return true;
}

/** Bind only owned map handlers; shutdown never removes another scene's listeners. */
export function bindMapKeys(scene:Phaser.Scene,actions:Record<string,()=>void>){
  const kb=scene.input.keyboard!;
  const handlers=Object.entries(actions).map(([key,action])=>{
    const handler=(event:KeyboardEvent)=>{if(acceptMenuKey(scene,event))action();};
    kb.on('keydown-'+key,handler);
    return {key,handler};
  });
  scene.events.once('shutdown',()=>handlers.forEach(({key,handler})=>kb.off('keydown-'+key,handler)));
}


/** Navegação por teclado/gamepad numa lista vertical de botões. */
export function menuNav(scene: Phaser.Scene, buttons: Button[], start = 0) {
  if(!buttons.length)return {focus:(_n:number)=>{}};
  let i = start;
  const focus = (n: number, quiet = false) => {
    if (!quiet&&n!==i) playSfx(scene, 'menu_move');
    i = (n + buttons.length) % buttons.length;
    buttons.forEach((b, k) => b.setFocus(k === i));
  };
  buttons.forEach((b,k)=>{b.root.emit('menu-managed');b.root.on('pointerover',()=>focus(k,true));b.root.on('pointerdown',()=>focus(k,true));});
  focus(i, true);
  const kb = scene.input.keyboard!;
  const accept=(event:KeyboardEvent)=>acceptMenuKey(scene,event);
  const trace=(action:string)=>{
    const history=(scene.data.get('menuTrace')??[]) as {action:string;y:number;label?:string}[];
    scene.data.set('menuTrace',[...history,{action,y:buttons[i].root.y,label:(buttons[i].root.list[1] as Phaser.GameObjects.Text)?.text}].slice(-12));
  };
  const navigate=(dir:number,event:KeyboardEvent)=>{if(accept(event)){focus(i+dir);trace('navigate');}};
  const up=(event:KeyboardEvent)=>navigate(-1,event);
  const down=(event:KeyboardEvent)=>navigate(1,event);
  const confirm=(event:KeyboardEvent)=>{if(accept(event)){trace('confirm');buttons[i].press();}};
  const confirmKeys=['ENTER','SPACE','Z','X','J'];
  for(const k of ['UP','W'])kb.on(`keydown-${k}`,up);
  for(const k of ['DOWN','S'])kb.on(`keydown-${k}`,down);
  for(const k of confirmKeys)kb.on(`keydown-${k}`,confirm);
  const pad=(_pad: Phaser.Input.Gamepad.Gamepad, btn: Phaser.Input.Gamepad.Button)=>{
    if(!scene.sys.isActive())return;
    if (btn.index === 12) focus(i - 1);
    else if (btn.index === 13) focus(i + 1);
    else if (btn.index === 0) buttons[i].press();
  };
  scene.input.gamepad?.on('down',pad);
  scene.events.once('shutdown',()=>{
    for(const k of ['UP','W'])kb.off(`keydown-${k}`,up);
    for(const k of ['DOWN','S'])kb.off(`keydown-${k}`,down);
    for(const k of confirmKeys)kb.off(`keydown-${k}`,confirm);
    scene.input.gamepad?.off('down',pad);
  });
  return { focus };
}
