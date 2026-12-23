import positions from './lights.json';
import './kokina.css';

const lights = document.querySelector('.lights');
positions.forEach(({ x, y, phase }, i) => {
  const bulb = document.createElement('span');
  bulb.className = 'bulb';
  bulb.style.left = (x * 100) + '%';
  bulb.style.top = (y * 100) + '%';
  bulb.style.setProperty('--duration', (1.4 + (i % 7) * .19) + 's');
  bulb.style.setProperty('--delay', (-phase * 2 - (i % 11) * .17) + 's');
  lights.appendChild(bulb);
});

const canvas = document.querySelector('#snow');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let width = 0, height = 0, flakes = [], sparks = [], frame = 0, last = 0, seed = 731;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function makeFlake(initial) {
  const depth = random();
  return { x: random() * width, y: initial ? random() * height : -12,
    r: .45 + depth * 2.1, speed: 16 + depth * 65,
    phase: random() * Math.PI * 2, alpha: .23 + depth * .62 };
}
function resize() {
  width = innerWidth; height = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  flakes = Array.from({ length: Math.min(240, Math.round(width * height / 6500)) }, () => makeFlake(true));
  if (motion.matches) paint(0);
}
function paint(dt) {
  ctx.clearRect(0, 0, width, height);
  const t = performance.now() / 1000;
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    f.y += f.speed * dt;
    f.x += (Math.sin(t * .8 + f.phase) * 13 + 7) * dt;
    if (f.y > height + 10) Object.assign(f, makeFlake(false));
    if (f.x > width + 12) f.x = -10;
    if (f.x < -12) f.x = width + 10;
    ctx.globalAlpha = f.alpha * (.8 + .2 * Math.sin(t * 1.8 + f.phase));
    ctx.fillStyle = '#e8f5ff';
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  sparks = sparks.filter(s => s.life > 0);
  for (const s of sparks) {
    s.life -= dt * 1.3; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 24 * dt;
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.strokeStyle = '#ffe4a4'; ctx.lineWidth = 1.3;
    const r = 3 + 4 * s.life;
    ctx.beginPath(); ctx.moveTo(s.x - r, s.y); ctx.lineTo(s.x + r, s.y);
    ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x, s.y + r); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, .05) : 0;
  last = now; paint(dt);
  frame = requestAnimationFrame(tick);
}
function updateMotion() {
  cancelAnimationFrame(frame); last = 0;
  if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  else paint(0);
}
document.addEventListener('pointerdown', e => {
  if (motion.matches || e.target.closest('button')) return;
  for (let i = 0; i < 12; i++) {
    const a = random() * Math.PI * 2, v = 25 + random() * 85;
    sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .5 + random() * .5 });
  }
});
const fullscreen = document.querySelector('#fullscreen');
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
  } catch { /* Some mobile browsers do not support the fullscreen API. */ }
});
document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekrana geç';
  fullscreen.setAttribute('aria-label', label); fullscreen.title = label;
});
addEventListener('resize', resize);
document.addEventListener('visibilitychange', updateMotion);
motion.addEventListener('change', updateMotion);
resize(); updateMotion();
