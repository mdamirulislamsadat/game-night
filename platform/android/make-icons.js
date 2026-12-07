// Renders the app icon at every Android density using Chrome. Rerun after
// changing the design:  node platform/android/make-icons.js
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RES = path.join(path.dirname(fileURLToPath(import.meta.url)), 'res');
const BROWSERS = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];

// The "eye" from the secret cards, glowing on the night sky.
const eye = (cx, cy, r) => `
  <circle cx="${cx}" cy="${cy}" r="${r * 1.9}" fill="url(#glow)"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ff4848" stroke-width="${r * 0.16}"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.56}" fill="#ff4848"/>
  <circle cx="${cx - r * 0.2}" cy="${cy - r * 0.2}" r="${r * 0.14}" fill="#ffd9d9"/>`;
const defs = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#ff4848" stop-opacity=".35"/><stop offset="1" stop-color="#ff4848" stop-opacity="0"/></radialGradient>
  <radialGradient id="sky" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#3a1a22"/><stop offset=".7" stop-color="#0c0b0e"/></radialGradient></defs>`;

const legacy = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${defs}
  <rect width="100" height="100" rx="22" fill="url(#sky)"/>${eye(50, 50, 22)}</svg>`;
const foreground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">${defs}${eye(54, 54, 20)}</svg>`;

const browser = await puppeteer.launch({ executablePath: BROWSERS.find(existsSync), headless: true });
const page = await browser.newPage();
async function render(svg, size, file, transparent) {
  await page.setViewport({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, omitBackground: transparent });
  console.log(path.relative(RES, file), size);
}
for (const [dpi, size] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
  await render(legacy, size, path.join(RES, `mipmap-${dpi}`, 'ic_launcher.png'), true);
}
await render(foreground, 432, path.join(RES, 'mipmap-xxxhdpi', 'ic_launcher_fg.png'), true);
await browser.close();
