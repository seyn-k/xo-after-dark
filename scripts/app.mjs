// Builds the personal copy of the site (with lyrics) and puts its icon on the Windows desktop.
// Usage: npm run app
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { build } from 'vite';

process.env.VITE_LYRICS = 'on';
await build({ base: '/', build: { outDir: 'release/site', emptyOutDir: true }, logLevel: 'warn' });

// An .ico file is a 22-byte header followed by the PNG.
const png = await sharp('public/favicon.png').resize(256, 256, { fit: 'contain', background: '#050505' }).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18);
writeFileSync('release/icon.ico', Buffer.concat([header, png]));

// WindowStyle 7 starts Node minimized; it closes itself as soon as the site opens.
const script = `
$link = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'XO After Dark.lnk'))
$link.TargetPath = $env:XO_NODE
$link.Arguments = '"' + $env:XO_LAUNCH + '"'
$link.WorkingDirectory = $env:XO_ROOT
$link.IconLocation = $env:XO_ICON
$link.Description = 'XO After Dark'
$link.WindowStyle = 7
$link.Save()
$link.FullName`;
const shortcut = execFileSync('powershell.exe', ['-NoProfile', '-Command', script], {
  encoding: 'utf8',
  env: { ...process.env, XO_NODE: process.execPath, XO_LAUNCH: resolve('desktop/launch.mjs'), XO_ROOT: resolve('.'), XO_ICON: resolve('release/icon.ico') },
});
console.log(`Icon ready: ${shortcut.trim()}`);
