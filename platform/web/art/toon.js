// The Game Night drawing style: ink outlines, flat colour, one hard cel
// shadow and a small highlight, like hand-inked anime cels. No blur, no grain.
// Created by S.A.D.A.T.
import { uid, shade } from './svg.js';

export const INK = '#1d1722';
export const LINE = 3;

// A filled shape with a hard shadow on its lower-right and an ink outline.
export function cel(d, base, { shadow = shade(base, -0.28), k = 5, w = LINE, light = null } = {}) {
  const id = uid('c');
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`
    + `<path d="${d}" fill="${shadow}"/>`
    + `<path d="${d}" fill="${base}" transform="translate(${-k} ${-k * 0.8})" clip-path="url(#${id})"/>`
    + (light ? `<path d="${d}" fill="none" stroke="${light}" stroke-width="${w * 1.6}" stroke-opacity=".55" transform="translate(${k * 0.5} ${k * 0.5})" clip-path="url(#${id})"/>` : '')
    + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

// A plain inked shape with no shading (small parts).
export const flat = (d, fill, w = LINE) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

// A thick limb drawn like a stick figure's line: ink first, colour on top.
export function limb(d, color, width = 13, w = LINE) {
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width + w * 2}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="${shade(color, -0.3)}" stroke-width="${width * 0.35}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${width * 0.22} ${width * 0.18})" opacity=".8"/>`;
}

export const dot = (x, y, r, fill, w = LINE) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;

// Big anime eyes. look: -1..1 shifts the pupils; mood: 'calm'|'fierce'|'sly'|'wide'|'closed'
export function eyes(cx, cy, gap, color, { size = 1, mood = 'calm', look = 0 } = {}) {
  let out = '';
  for (const side of [-1, 1]) {
    const x = cx + side * gap, rx = 8.5 * size, ry = 10.5 * size;
    if (mood === 'closed') {
      out += `<path d="M${x - rx} ${cy} Q${x} ${cy + ry * 0.6} ${x + rx} ${cy}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      continue;
    }
    const lid = mood === 'fierce' ? `M${x - rx - 2} ${cy - ry * 0.55 + side * 3} L${x + rx + 2} ${cy - ry * 0.55 - side * 3}` : mood === 'sly' ? `M${x - rx - 1} ${cy - ry * 0.25} Q${x} ${cy - ry * 0.55} ${x + rx + 1} ${cy - ry * 0.25}` : `M${x - rx - 2} ${cy - ry * 0.45} Q${x} ${cy - ry * 1.15} ${x + rx + 2} ${cy - ry * 0.45}`;
    const clip = uid('e');
    const top = mood === 'fierce' ? cy - ry * 0.55 : mood === 'sly' ? cy - ry * 0.3 : cy - ry;
    out += `<clipPath id="${clip}"><rect x="${x - rx - 3}" y="${top}" width="${rx * 2 + 6}" height="${ry * 2 + 6}"/></clipPath>`;
    out += `<g clip-path="url(#${clip})"><ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fbf7f0"/>`;
    const px = x + look * 2.4;
    out += `<ellipse cx="${px}" cy="${cy + 1}" rx="${rx * 0.78}" ry="${ry * 0.86}" fill="${color}"/><path d="M${px - rx * 0.78} ${cy - 1} A${rx * 0.78} ${ry * 0.86} 0 0 1 ${px + rx * 0.78} ${cy - 1} Z" fill="${shade(color, -0.45)}"/>`;
    out += `<ellipse cx="${px}" cy="${cy + 1.5}" rx="${rx * 0.34}" ry="${ry * 0.46}" fill="#120c14"/>`;
    out += `<circle cx="${px + rx * 0.32}" cy="${cy - ry * 0.32}" r="${2.6 * size}" fill="#fff"/><circle cx="${px - rx * 0.3}" cy="${cy + ry * 0.4}" r="${1.3 * size}" fill="#fff" opacity=".85"/></g>`;
    out += `<path d="${lid}" stroke="${INK}" stroke-width="${3.6 * size}" fill="none" stroke-linecap="round"/>`;
    out += `<path d="M${x + side * (rx + 1)} ${cy - ry * 0.4} l${side * 4} ${-3}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  return out;
}

// Flat colour-graded backdrop: two tones, a horizon and a few hard shapes.
export function backdrop(top, bottom, { horizon = 0.62, w = 200, h = 260, extra = '' } = {}) {
  const y = h * horizon;
  return `<rect width="${w}" height="${y}" fill="${top}"/><rect y="${y}" width="${w}" height="${h - y}" fill="${bottom}"/>${extra}`;
}
