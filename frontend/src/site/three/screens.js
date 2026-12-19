// Canvas drawings used as device screens. All values are sample data.
import { CanvasTexture, SRGBColorSpace } from 'three';

const BODY = '"Instrument Sans", sans-serif';
const HEAD = '"Bricolage Grotesque", sans-serif';

/**
 * Screens are drawn in a 780-wide layout but stored smaller: every redraw is
 * sent to the graphics chip again, which is what stalls older machines.
 */
export function screenTexture(width, height, draw) {
  const scale = width > 400 ? 0.6 : 1;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext('2d');
  context.scale(scale, scale);
  draw?.(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function box(g, x, y, w, h, r, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

function write(g, text, x, y, size, color, weight = 500, family = BODY) {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${family}`;
  g.fillText(text, x, y);
}

function chrome(g) {
  g.textAlign = 'left';
  box(g, 0, 0, 780, 1640, 96, '#f5f6fa');
  write(g, '9:41', 66, 76, 32, '#172036', 700);
  box(g, 280, 40, 220, 56, 28, '#05070f');
  box(g, 640, 56, 72, 24, 8, '#172036');
  box(g, 56, 152, 66, 66, 20, '#2a44d6');
  g.strokeStyle = '#fff';
  g.lineWidth = 6;
  g.lineJoin = 'round';
  g.beginPath();
  [[68, 188], [80, 188], [86, 172], [96, 204], [102, 188], [110, 188]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
  g.stroke();
  write(g, 'FitnessAI', 140, 198, 40, '#172036', 750, HEAD);
  box(g, 550, 164, 174, 46, 23, '#e8edff');
  write(g, 'Sample data', 572, 195, 24, '#2a44d6', 600);
}

function ring(g, cx, cy, radius, value, color) {
  g.lineWidth = 34;
  g.lineCap = 'round';
  g.strokeStyle = '#e5e9f3';
  g.beginPath();
  g.arc(cx, cy, radius, 0, Math.PI * 2);
  g.stroke();
  if (value <= 0) return;
  g.strokeStyle = color;
  g.beginPath();
  g.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * value);
  g.stroke();
}

/** The app's Today screen. */
export function todayScreen(g, p = 1) {
  chrome(g);
  const count = (to) => Math.round(to * p).toLocaleString('en-US');
  write(g, 'Good morning, Sam', 56, 300, 30, '#55607a');
  write(g, 'A steady start,', 56, 372, 66, '#172036', 750, HEAD);
  write(g, 'room to recharge.', 56, 444, 66, '#172036', 750, HEAD);
  box(g, 44, 490, 692, 420, 40, '#ffffff');
  ring(g, 390, 700, 150, 0.78 * p, '#2a44d6');
  g.textAlign = 'center';
  write(g, `${count(78)}%`, 390, 718, 96, '#172036', 750, HEAD);
  write(g, 'Recovery', 390, 764, 30, '#55607a');
  g.textAlign = 'left';
  const sleep = Math.round(462 * p);
  [
    ['Sleep', `${Math.floor(sleep / 60)}h ${String(sleep % 60).padStart(2, '0')}m`, '+24 min'],
    ['Movement', count(8240), '+12%'],
    ['Nutrition', count(1640), 'of 2,200 kcal'],
    ['Resting HR', `${count(58)} bpm`, '−2 bpm'],
  ].forEach(([label, value, note], i) => {
    const x = 44 + (i % 2) * 356;
    const y = 934 + Math.floor(i / 2) * 208;
    box(g, x, y, 336, 188, 32, '#ffffff');
    write(g, label, x + 30, y + 50, 28, '#55607a');
    write(g, value, x + 30, y + 118, 62, '#172036', 750, HEAD);
    write(g, note, x + 30, y + 158, 24, '#1f7a48', 600);
  });
  box(g, 44, 1372, 692, 196, 32, '#e6f4ec');
  write(g, 'Suggestion, not a measurement', 76, 1424, 26, '#156038', 600);
  write(g, 'A gentler start, a stronger day', 76, 1478, 38, '#172036', 700, HEAD);
  write(g, 'A balanced lunch and a relaxed walk fit today.', 76, 1528, 27, '#3f4a63');
}

/**
 * The pairing screen: `rows` are [label, value] pairs, `p` is how much has
 * arrived, `phase` is 'search' | 'found' | 'sync' | 'done'.
 */
export function syncScreen(g, { title, rows, p, phase }) {
  chrome(g);
  const heading = { search: 'Looking nearby', found: 'Device found', sync: 'Syncing', done: 'All caught up' }[phase];
  write(g, heading, 56, 330, 76, '#172036', 750, HEAD);
  write(g, title, 56, 388, 34, '#55607a');
  ring(g, 390, 640, 150, p, phase === 'done' ? '#1f9d63' : '#2a44d6');
  g.textAlign = 'center';
  if (phase === 'done') write(g, '✓', 390, 682, 130, '#1f9d63', 700);
  else write(g, `${Math.round(p * 100)}%`, 390, 672, 92, '#172036', 750, HEAD);
  g.textAlign = 'left';
  rows.forEach(([label, value], i) => {
    const y = 860 + i * (rows.length > 3 ? 172 : 200);
    const height = rows.length > 3 ? 152 : 176;
    const arrived = p >= (i + 1) / (rows.length + 0.4);
    box(g, 44, y, 692, height, 32, '#ffffff');
    write(g, label, 80, y + height / 2 + 12, 34, arrived ? '#172036' : '#8b93a8', 600);
    g.textAlign = 'right';
    if (arrived) write(g, value, 700, y + height / 2 + 18, 50, '#2a44d6', 750, HEAD);
    else box(g, 560, y + height / 2 - 12, 140, 24, 12, '#e5e9f3');
    g.textAlign = 'left';
  });
}

const SERIES = {
  Sleep: [6.8, 7.1, 6.5, 7.9, 7.2, 7.4, 7.7],
  Recovery: [64, 72, 61, 83, 69, 74, 78],
  Nutrition: [1980, 2140, 1870, 2050, 2210, 1930, 1640],
  Activity: [9.1, 12.4, 7.8, 8.6, 5.1, 4.2, 11.4],
};

/** One signal at a time, beside the digital twin. `item` comes from STEPS. */
export function signalScreen(g, item, p = 1) {
  chrome(g);
  write(g, item.key === 'Together' ? 'Your day' : item.key, 56, 330, 84, '#172036', 750, HEAD);
  write(g, item.status, 56, 392, 32, '#55607a');
  box(g, 44, 440, 692, 330, 40, '#ffffff');
  const target = Number(item.value.replace(/,/g, ''));
  const digits = item.value.split('.')[1]?.length || 0;
  g.textAlign = 'center';
  write(g, (target * p).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }), 390, 650, 190, '#2a44d6', 750, HEAD);
  write(g, item.unit, 390, 720, 34, '#55607a');
  g.textAlign = 'left';

  box(g, 44, 800, 692, 390, 40, '#ffffff');
  const series = SERIES[item.key];
  if (series) {
    write(g, 'Last seven days', 80, 858, 28, '#55607a');
    const max = Math.max(...series);
    series.forEach((v, i) => {
      const height = (v / max) * 270 * p;
      box(g, 86 + i * 90, 1156 - height, 62, height, 16, i === 6 ? '#2a44d6' : '#bdd0fb');
    });
  } else {
    [['Sleep', 0.82, '#8fa6ff'], ['Recovery', 0.78, '#2a44d6'], ['Nutrition', 0.75, '#4da3ff'], ['Activity', 0.54, '#1f9d63']].forEach(([label, value, color], i) => {
      const y = 880 + i * 82;
      write(g, label, 80, y, 30, '#172036', 600);
      box(g, 290, y - 22, 410, 22, 11, '#e5e9f3');
      box(g, 290, y - 22, 410 * value * p, 22, 11, color);
    });
  }

  item.stats.forEach(([label, value], i) => {
    const y = 1220 + i * 122;
    box(g, 44, y, 692, 106, 28, '#ffffff');
    write(g, label, 80, y + 66, 30, '#55607a');
    g.textAlign = 'right';
    write(g, value, 700, y + 68, 38, '#172036', 700, HEAD);
    g.textAlign = 'left';
  });
}

export function watchScreen(g, round = false) {
  box(g, 0, 0, 320, round ? 320 : 380, round ? 160 : 80, '#03071c');
  const dy = round ? -26 : 0;
  g.textAlign = 'center';
  write(g, round ? 'Strain' : 'Recovery', 160, 84, 32, '#8fa6d8');
  write(g, round ? '11.4' : '78%', 160, 210 + dy / 2, 112, '#ffffff', 750, HEAD);
  write(g, round ? 'Moderate' : 'Good', 160, 262 + dy, 34, '#7fe3ff', 600);
  g.strokeStyle = '#4da3ff';
  g.lineWidth = 7;
  g.beginPath();
  [0, 8, 2, 18, -22, 6, 0, 12, -4, 0].forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](58 + i * 23, 316 + dy * 1.6 + v));
  g.stroke();
}
