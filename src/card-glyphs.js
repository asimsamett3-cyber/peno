const canvas = document.querySelector('.card-glyphs');
const card = document.querySelector('#gift-card');
const context = canvas.getContext('2d');
const columns = 68, rows = 26, cellWidth = 6, cellHeight = 9;
const marks = '.:;+-*/|\\_#%';
const words = ['kokina', 'gift', 'winter', 'snow', 'love'];

function noise(x, y, seed = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function drawCard(frame) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.font = 'bold 8px Consolas, "Courier New", monospace';
  context.textBaseline = 'alphabetic';
  context.textAlign = 'center';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const edge = Math.min(x, y, columns - 1 - x, rows - 1 - y);
      // Clip the corners in character cells, as in the bouquet's glyph grid.
      const cornerX = Math.min(x, columns - 1 - x);
      const cornerY = Math.min(y, rows - 1 - y);
      if (cornerX + cornerY < 2) continue;
      const grain = noise(x, y);
      const shimmer = noise(x, y, Math.floor(frame / 4));
      const border = edge === 0 || edge === 2 || edge === 3 && cornerX < 5;
      const corner = cornerX < 9 && cornerY < 6 && cornerX + cornerY < 12;
      const warm = border || corner;
      const light = 0.72 + grain * .24 + shimmer * .10;
      const rgb = border ? [204, 145, 77] : corner
        ? (grain > .48 ? [179, 61, 59] : [54, 115, 78])
        : [83, 51, 30];
      const color = rgb.map(v => Math.round(v * light));
      const px = x * cellWidth, py = y * cellHeight;
      context.fillStyle = 'rgb(' + color.join(',') + ')';
      context.fillRect(px, py, cellWidth, cellHeight);
      let glyph = marks[Math.floor(noise(x, y, Math.floor(frame / 8)) * marks.length)];
      if (border && (y === 0 || y === rows - 1 || y === 2 || y === rows - 3)) glyph = '-';
      else if (border && (x === 0 || x === columns - 1 || x === 2 || x === columns - 3)) glyph = '|';
      else if (!warm && y % 5 === 0) {
        const word = words[Math.floor(noise(0, y) * words.length)];
        const offset = (x + y * 3) % 19;
        if (offset < word.length) glyph = word[offset];
      }
      const ink = border ? [255, 211, 135] : corner
        ? (grain > .48 ? [255, 116, 101] : [113, 188, 127])
        : [171, 114, 66];
      context.fillStyle = 'rgb(' + ink.map(v => Math.round(v * light)).join(',') + ')';
      context.fillText(glyph, px + cellWidth / 2, py + 7);
    }
  }
}

let frame = 0;
drawCard(frame);
setInterval(() => {
  if (card.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  drawCard(++frame);
}, 220);

// Rasterize the lettering only as a mask. The visible letters are drawn
// entirely from small colored ASCII glyphs, using the bouquet's cell style.
const message = card.querySelector('.ascii-message');
const ink = message.getContext('2d');
const mask = document.createElement('canvas');
mask.width = message.width;
mask.height = message.height;
const maskContext = mask.getContext('2d', { willReadFrequently: true });
const lines = [...card.querySelectorAll('.ascii-line')].map(line => line.textContent);
maskContext.font = 'bold 25px Consolas, "Courier New", monospace';
maskContext.textAlign = 'center';
maskContext.fillStyle = '#fff';
maskContext.fillText(lines[0], 204, 105);
const secondWidth = maskContext.measureText(lines[1]).width;
const secondStart = (408 - secondWidth - 22) / 2;
maskContext.textAlign = 'left';
maskContext.fillText(lines[1], secondStart, 141);
const heartX = secondStart + secondWidth + 12;
maskContext.fillStyle = '#ff5555';
maskContext.beginPath();
maskContext.moveTo(heartX, 141);
maskContext.bezierCurveTo(heartX - 20, 128, heartX - 6, 121, heartX, 129);
maskContext.bezierCurveTo(heartX + 7, 121, heartX + 19, 128, heartX, 141);
maskContext.fill();
const baseMessage = document.createElement('canvas');
baseMessage.width = 408;
baseMessage.height = 234;
const baseInk = baseMessage.getContext('2d');
baseInk.drawImage(mask, 0, 0);
baseInk.globalCompositeOperation = 'source-atop';
baseInk.fillStyle = 'rgba(255, 211, 145, .55)';
baseInk.fillRect(0, 0, 408, 234);
baseInk.globalCompositeOperation = 'source-over';
const pixels = maskContext.getImageData(0, 0, 408, 234).data;
const letterCells = [];
for (let y = 85; y < 146; y += 4) {
  for (let x = 35; x < 374; x += 3) {
    const index = ((y + 2) * 408 + x + 1) * 4;
    if (pixels[index + 3] < 75) continue;
    letterCells.push({ x, y, heart: pixels[index + 1] < 160 });
  }
}
const letterMarks = '|/.-+*:#';
function drawMessage(tick, reveal) {
  ink.clearRect(0, 0, 408, 234);
  ink.save();
  ink.beginPath();
  ink.rect(0, 0, 408 * reveal, 234);
  ink.clip();
  ink.drawImage(baseMessage, 0, 0);
  ink.globalCompositeOperation = 'source-atop';
  ink.font = 'bold 4.5px Consolas, "Courier New", monospace';
  ink.textAlign = 'center';
  ink.textBaseline = 'alphabetic';
  for (const { x, y, heart } of letterCells) {
    if (x / 408 > reveal) continue;
    const variation = noise(x, y, tick);
    const glyph = letterMarks[Math.floor(variation * letterMarks.length)];
    const brightness = .78 + .22 * noise(x, y);
    ink.fillStyle = heart
      ? 'rgba(135, 18, 38, .55)'
      : 'rgba(110, 59, 23, ' + (.3 + .2 * brightness) + ')';
    ink.fillText(glyph, x + 1.5, y + 4);
  }
  ink.restore();
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let messageStart = 0, messageTick = -1;
drawMessage(0, 1);
new MutationObserver(() => {
  if (!card.hidden) {
    messageStart = performance.now();
    messageTick = -1;
  }
}).observe(card, { attributes: true, attributeFilter: ['hidden'] });
function animateMessage(now) {
  if (!card.hidden) {
    drawSnow(now);
    const age = now - messageStart;
    const tick = reducedMotion.matches ? 0 : Math.floor(age / 180);
    if (tick !== messageTick) {
      drawMessage(tick, reducedMotion.matches ? 1 : Math.min(1, .08 + age / 1700));
      messageTick = tick;
    }
  }
  requestAnimationFrame(animateMessage);
}
requestAnimationFrame(animateMessage);

const snowCanvas = card.querySelector('.card-snow');
const snowInk = snowCanvas.getContext('2d');
let lastSnowFrame = 0;
const flakes = Array.from({ length: 22 }, (_, i) => ({
  x: noise(i, 2) * 408,
  phase: noise(i, 3) * 270,
  speed: 14 + noise(i, 4) * 30,
  size: 5 + noise(i, 5) * 5
}));
function drawSnow(now) {
  if (now - lastSnowFrame < 40) return;
  lastSnowFrame = now;
  const age = Math.max(0, (now - messageStart) / 1000);
  const t = reducedMotion.matches ? 0 : age;
  snowInk.clearRect(0, 0, 408, 234);
  snowInk.textAlign = 'center';
  snowInk.textBaseline = 'middle';
  for (let i = 0; i < flakes.length; i++) {
    const flake = flakes[i];
    const y = (flake.phase + t * flake.speed) % 258 - 12;
    const x = (flake.x + 408 + Math.sin(t * .8 + i) * 9) % 408;
    const overText = y > 85 && y < 151 && x > 45 && x < 365;
    snowInk.fillStyle = overText ? '#e2f4ff65' : '#e2f4ffb8';
    snowInk.font = 'bold ' + flake.size + 'px Consolas, monospace';
    snowInk.fillText(i % 3 === 0 ? '*' : i % 3 === 1 ? '+' : '.', x, y);
  }
  // Snow gathers in small patches on the upper edge of the card.
  const amount = reducedMotion.matches ? 1 : Math.min(1, age / 5);
  for (let i = 0; i < 135 * amount; i++) {
    const cluster = i % 9;
    const x = 12 + cluster * 47 + (noise(i, 8) - .5) * 27;
    const y = 2 + noise(i, 9) * (3 + 5 * amount);
    snowInk.fillStyle = i % 3 ? '#d5ebf3c9' : '#ffffffeb';
    snowInk.font = 'bold 6px Consolas, monospace';
    snowInk.fillText(i % 4 ? '.' : '*', x, y);
  }
}

