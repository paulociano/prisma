// Package the already-built pilot, preserving its hashed JS and selected asset files.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {AUDIO_KEYS} from '../src/spatial/audio.js';
const src='dist',out='.debug/spatial-preview';
await fs.rm(out,{recursive:true,force:true});await fs.mkdir(path.join(out,'assets'),{recursive:true});
const copy=async rel=>{const dest=path.join(out,rel);await fs.mkdir(path.dirname(dest),{recursive:true});await fs.copyFile(path.join(src,rel),dest);};
const html=await fs.readFile(src+'/spatial.html','utf8');
await fs.writeFile(out+'/spatial.html',html.replace('<a href="./">Campanha</a>','<a href="./spatial.html">Reiniciar</a>'));
await fs.writeFile(out+'/index.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./spatial.html"><a href="./spatial.html">Abrir PRISMA Spatial</a></html>');
for(const f of await fs.readdir(src+'/assets',{withFileTypes:true}))if(f.isFile()&&/\.(js|css|woff2?|wasm|map)$/.test(f.name))await copy('assets/'+f.name);
const manifest=JSON.parse(await fs.readFile(src+'/assets/manifest.json','utf8'));
const keys=new Set(['part2_iris_idle','part2_iris_run','part2_iris_jump','part2_iris_attack','part2_iris_dash','w8_enemy','w8_props','w8_ground','spark_anim','w8_boss_idle','w8_boss_attack','w8_boss_end','w9_ground','w9_props','w9_enemy','w9_boss_idle','w9_boss_attack','w9_boss_end','w10_ground','w10_props','w10_enemy','w10_boss_idle','w10_boss_attack','w10_boss_end','w11_ground','w11_props','w11_enemy','w11_boss_idle','w11_boss_attack','w11_boss_end','part2_iris_swim','w12_ground','w12_props','w12_enemy','w12_boss_idle','w12_boss_attack','w12_boss_end','w13_ground','w13_props','w13_enemy','w13_boss_idle','w13_boss_attack','w13_boss_end']);
const sprites=manifest.sprites.filter(s=>keys.has(s.key));for(const e of sprites){await copy('assets/'+e.file);if(e.json)await copy('assets/'+e.json);}
for(const k of ['w8_enemy','spark_anim','w9_ground','w9_props','w9_enemy','w9_boss_idle','w9_boss_attack','w9_boss_end','w10_ground','w10_props','w10_enemy','w10_boss_idle','w10_boss_attack','w10_boss_end','w11_ground','w11_props','w11_enemy','w11_boss_idle','w11_boss_attack','w11_boss_end','part2_iris_swim','w12_ground','w12_props','w12_enemy','w12_boss_idle','w12_boss_attack','w12_boss_end','w13_ground','w13_props','w13_enemy','w13_boss_idle','w13_boss_attack','w13_boss_end'])assert.ok(sprites.some(e=>e.key===k),'missing required sprite '+k);
const audio=(manifest.audio||[]).filter(e=>AUDIO_KEYS.includes(e.key));for(const e of audio)await copy('assets/'+e.file);assert.equal(audio.length,AUDIO_KEYS.length,'missing pilot audio');await fs.writeFile(out+'/assets/manifest.json',JSON.stringify({sprites,audio}));
const authored=['iris_idle','iris_run','iris_jump','iris_attack','iris_dash','fps_staff','opal_props','snow_top','ice_wall'];
for(const name of authored)await copy('spatial-ready/'+name+'.png');try{await fs.access(src+'/spatial-ready/sparkle_hover.png');await copy('spatial-ready/sparkle_hover.png');}catch(e){if(e.code!=='ENOENT')throw e;console.log('Sparkle directional art pending; original atlas included');}
await fs.writeFile(out+'/LEIA-ME.txt','PRISMA Spatial | teste experimental de Opala\n\nExtraia todos os arquivos. No Windows, abra um terminal nesta pasta e execute:\n  py -m http.server 8765\nAbra http://localhost:8765/ no Chrome ou Edge.\nSe usar macOS/Linux: python3 -m http.server 8765\nNão abra o HTML diretamente por file://. Não requer npm ou conexão após download.\nWASD/setas, espaço, Shift, X, C, Z (planar), B (impacto), G (defesa), F, V alterna 3ª/1ª pessoa, Q/E, R. Esc libera mouse; P pausa, áudio e opções de comparação.\nDezoito percursos: Opala, Âmbar, Ametista, Jade, Mercúrio e Obsidiana, com seis arenas. F sintoniza monólitos durante o eclipse. F gira espelhos energizados. Na água, Espaço sobe e Ctrl mergulha. L aciona a luz de Sparkle em Ametista. Sem campanha nem saves persistentes. Desktop.\n');
await fs.writeFile(out+'/ABRIR-WINDOWS.bat','@echo off\r\ncd /d "%~dp0"\r\nwhere py >nul 2>nul || (echo Python 3 nao encontrado. Instale Python 3 ou use outro servidor HTTP local. & pause & exit /b 1)\r\nstart "" "http://localhost:8765/"\r\npy -m http.server 8765 --bind 127.0.0.1\r\npause\r\n');
const hashes={};async function walk(dir=''){for(const e of await fs.readdir(path.join(out,dir),{withFileTypes:true})){const rel=path.join(dir,e.name);if(e.isDirectory())await walk(rel);else hashes[rel]=createHash('sha256').update(await fs.readFile(path.join(out,rel))).digest('hex');}}await walk();
await fs.writeFile(out+'/BUILD.json',JSON.stringify({commit:process.env.GITHUB_SHA||'local',source:'validated dist',files:hashes},null,2));
console.log('Spatial preview packaged:',Object.keys(hashes).length,'files');
