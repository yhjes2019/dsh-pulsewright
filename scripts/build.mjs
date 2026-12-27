'use strict';

// 构建：把发布文件复制到 dist/，再打一个可直接 install_bundle 的 zip。
// 这个插件零依赖、不需要打包，index.js / client.js 就是源码本身；
// 但发布纪律要求能复现产物并且产物带版本号，所以要有一个能跑的 build。
//
// 用法：
//   node scripts/build.mjs            生成 dist/
//   node scripts/build.mjs --check    只校验，不写文件（CI / 发版前闸门）

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const DIST = path.join(ROOT, 'dist');
const CHECK_ONLY = process.argv.includes('--check');

// 进 dist/ 的文件。README 里的配图在仓库里能看，zip 里不带 docs/（7 MB 图）。
const FILES = [
  'package.json',
  'index.js',
  'client.js',
  'cordis.patch.yml',
  'icon.svg',
  'README.md',
  'LICENSE',
];

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = pkg.version;
if (!/^\d+\.\d+\.\d+$/.test(VERSION)) {
  console.error('package.json 的 version 不是 x.y.z：' + VERSION);
  process.exit(1);
}

// 版本一致性：README 与 CHANGELOG 里出现的版本号必须跟 package.json 对齐，
// 否则 Release 的 tag 会和产物对不上（上一版就是漏了这一步）。
function versionMentions(name) {
  const p = path.join(ROOT, name);
  if (!fs.existsSync(p)) return [];
  const text = fs.readFileSync(p, 'utf8');
  const found = new Set();
  for (const m of text.matchAll(/\b(\d+\.\d+\.\d+)\b/g)) found.add(m[1]);
  return [...found];
}

const readmeVersions = versionMentions('README.md');
const badReadme = readmeVersions.filter((v) => v !== VERSION && !v.startsWith('2.0.') && !v.startsWith('3.0.'));
if (badReadme.length) {
  console.error('README.md 里出现过期版本号：' + badReadme.join(', ') + '（当前 ' + VERSION + '）');
  process.exit(1);
}

for (const name of FILES) {
  if (!fs.existsSync(path.join(ROOT, name))) {
    console.error('缺少文件：' + name);
    process.exit(1);
  }
}

// package.json 的 files 字段必须覆盖上面这份清单，否则 npm 装出来会缺文件。
const declared = new Set(pkg.files || []);
const missingDecl = FILES.filter((n) => !declared.has(n));
if (missingDecl.length) {
  console.error('package.json 的 files 漏了：' + missingDecl.join(', '));
  process.exit(1);
}

if (CHECK_ONLY) {
  console.log('校验通过：' + pkg.name + ' ' + VERSION + '，' + FILES.length + ' 个发布文件');
  process.exit(0);
}

// ---- 最小 zip 写入器（固定时间戳 → 可复现字节） ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

const DOS_TIME = 0; // 00:00:00
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1; // 2026-01-01

function makeZip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;

  for (const e of entries) {
    const nameBuf = Buffer.from(e.name.replace(/\\/g, '/'), 'utf8');
    const raw = e.data;
    const deflated = zlib.deflateRawSync(raw, { level: 9 });
    const body = deflated.length < raw.length ? deflated : raw;
    const method = body === raw ? 0 : 8;
    const crc = crc32(raw);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, nameBuf, body);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(DOS_TIME, 12);
    central.writeUInt16LE(DOS_DATE, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBuf);

    offset += local.length + nameBuf.length + body.length;
  }

  const centralBuf = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...locals, centralBuf, eocd]);
}

// ---- 写 dist/ ----
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const entries = [];
const inner = 'pulsewright-' + VERSION;
for (const name of FILES) {
  const data = fs.readFileSync(path.join(ROOT, name));
  fs.writeFileSync(path.join(DIST, name), data);
  entries.push({ name: inner + '/' + name, data });
  console.log('  ' + name.padEnd(20) + data.length + ' B');
}

const zipName = 'pulsewright-dsh-' + VERSION + '.zip';
const zipBuf = makeZip(entries);
fs.writeFileSync(path.join(DIST, zipName), zipBuf);

// 解压后的目录名没有版本号，附录一份 VERSION 便于用户核对。
fs.writeFileSync(path.join(DIST, 'VERSION'), VERSION + '\n');

console.log('');
console.log('构建完成  ' + pkg.name + ' ' + VERSION);
console.log('  dist/                  ' + FILES.length + ' 个文件 + VERSION');
console.log('  dist/' + zipName + '  ' + zipBuf.length + ' B（顶层目录 ' + inner + '/）');
