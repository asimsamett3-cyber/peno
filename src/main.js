import './style.css';
import './card-glyphs.js';
import { gunzipSync } from 'fflate';
import scenePoints from '../scene-points.json';
import * as shaders from './shaders.js';

const canvas = document.querySelector('#scene');
const status = document.querySelector('#status');
const fullscreen = document.querySelector('#fullscreen');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
  } catch { /* Fullscreen may be unavailable in an embedded browser. */ }
});
document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekrana geç';
  fullscreen.title = label;
  fullscreen.setAttribute('aria-label', label);
});

async function loadGeometry() {
  const response = await fetch('/bouquet-geometry.bin.gz');
  if (!response.ok) throw new Error('Geometri yüklenemedi.');
  const bytes = new Uint8Array(await response.arrayBuffer());
  return bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes;
}

function start(bytes) {
  const gl = canvas.getContext('webgl2', {
    alpha: false, antialias: false, depth: true, premultipliedAlpha: false,
    powerPreference: 'high-performance'
  });
  if (!gl) throw new Error('Bu sahne için WebGL 2 destekleyen bir tarayıcı gerekiyor.');

  function program(vertex, fragment) {
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      return shader;
    }
    const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const locations = new Map();
    return { p, loc(name) {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(p, name));
      return locations.get(name);
    }};
  }
  const ground = program(shaders.screenVertex, shaders.groundFragment);
  const points = program(shaders.pointVertex, shaders.pointFragment);
  const glow = program(shaders.glowVertex, shaders.glowFragment);
  const snow = program(shaders.snowVertex, shaders.snowFragment);
  const cells = program(shaders.screenVertex, shaders.cellsFragment);
  const glyph = program(shaders.screenVertex, shaders.glyphFragment);
  const gift = program(shaders.giftVertex, shaders.giftFragment);
  const empty = gl.createVertexArray();
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.SHORT, false, 16, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.BYTE, true, 16, 8);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 16, 12);
  gl.bindVertexArray(empty);
  const count = bytes.byteLength / 16;

  function texture(w, h, data, filter = gl.NEAREST) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return tex;
  }
  function target(w, h, depth) {
    const tex = texture(w, h, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    let depthTex;
    if (depth) {
      depthTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, depthTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0,
        gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('WebGL çizim alanı oluşturulamadı.');
    }
    return { fb, tex, w, h, depthTex };
  }
  function release(t) {
    if (!t) return;
    gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex);
    if (t.depthTex) gl.deleteTexture(t.depthTex);
  }
  const words = ['', 'snowfall', 'kokina', 'ruscusleaf', 'stem', 'orange',
    'pinecone', 'gift', 'winterbouquet', 'happynewyear', 'snow', 'frozen', '*+.'];
  const wordData = new Uint8Array(16 * 13 * 4);
  words.forEach((word, row) => {
    wordData[(row * 16) * 4] = Math.max(1, word.length);
    for (let i = 0; i < Math.max(1, word.length); i++) {
      wordData[(row * 16 + i + 1) * 4] = (word[i] || ' ').charCodeAt(0);
    }
  });
  const wordTex = texture(16, 13, wordData);
  const atlasCanvas = document.createElement('canvas');
  const gw = 12, gh = 18;
  atlasCanvas.width = 16 * gw; atlasCanvas.height = 8 * gh;
  const a = atlasCanvas.getContext('2d');
  a.fillStyle = '#000'; a.fillRect(0, 0, atlasCanvas.width, atlasCanvas.height);
  a.fillStyle = '#fff'; a.font = 'bold 15px Consolas, "Courier New", monospace';
  a.textBaseline = 'alphabetic';
  for (let i = 32; i < 127; i++) a.fillText(String.fromCharCode(i), (i % 16) * gw, Math.floor(i / 16) * gh + 15);
  const atlas = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);

  const giftCanvas = document.createElement('canvas');
  giftCanvas.width = 408; giftCanvas.height = 234;
  const giftInk = giftCanvas.getContext('2d');
  const giftTexture = texture(408, 234, null);
  const giftLayers = [...document.querySelectorAll('.card-glyphs, .ascii-message, .card-snow')];
  document.documentElement.classList.add('webgl-gift');

  const sources = new Float32Array(64 * 4);
  function fillSources(list) {
    sources.fill(0);
    list.slice(0, 64).forEach((s, i) => sources.set([...s.p, s.phase], i * 4));
  }
  let sceneTarget, cellTarget, cols = 1, rows = 1, aspect = 1, worldH = 686;
  let pixelScale = 1, elapsed = 0, previous = 0, raf = 0, lost = false;
  let startTime = performance.now(), turnAngle = 0, lift = 0, tilt = 0, paperOpen = 0, manualPlayback = false;
  let cardRequest = null, cardFocused = false, giftPose = null;
  const readButton = document.querySelector('#read-card');
  const card = document.querySelector('#gift-card');
  const maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  function smooth(x) {
    const u = Math.max(0, Math.min(1, x));
    return u * u * (3 - 2 * u);
  }
  function freeRotation(seconds) {
    const t = Math.max(0, seconds - 2.2), ramp = 1.5, v = Math.min(1, t / ramp), speed = .48;
    return {
      angle: speed * (t < ramp ? ramp * (v ** 3 - .5 * v ** 4) : t - ramp / 2),
      velocity: speed * smooth(v)
    };
  }
  function updateTimeline() {
    const rise = smooth(elapsed / 2.2);
    lift = rise * (52 + 2.5 * Math.sin(Math.max(0, elapsed - 2.2) * 1.35));
    turnAngle = freeRotation(elapsed).angle;
    tilt = 0;
    paperOpen = 0;
    if (cardRequest && !cardRequest.reduced) {
      const r = cardRequest, since = elapsed - r.at;
      const u = Math.max(0, Math.min(1, since / r.duration));
      // Hermite interpolation preserves the current turn speed and stops facing forward.
      turnAngle = r.angle + (r.target - r.angle) * smooth(u) +
        r.velocity * r.duration * (u ** 3 - 2 * u ** 2 + u);
      tilt = -.20 * smooth((since - .25) / 1.5);
      paperOpen = smooth((since - r.duration * .75 - .1) / 1.1);
    } else if (cardRequest?.reduced) {
      turnAngle = 0; lift = 0; paperOpen = 1;
    }
    const showRead = !cardRequest && (elapsed >= 2.2 || (motion.matches && !manualPlayback));
    if (readButton.hidden === showRead) readButton.hidden = !showRead;
    updateCard();
  }
  function updateCard() {
    giftPose = null;
    if (!cardRequest) {
      if (!card.hidden) card.hidden = true;
      cardFocused = false;
      return;
    }
    const r = cardRequest;
    const raw = r.reduced ? 1 : Math.max(0, Math.min(1,
      (elapsed - r.at - r.duration * .75 - .65) / 2.4));
    if (raw <= 0) return;
    const progress = smooth(raw);
    // Start at the front fold of the wrapping paper.
    let x = 0, y = 473, z = 65;
    const rise = Math.max(0, (528 - y) / 330);
    x += 3 * rise ** 1.5 * Math.sin(3.556 - 1.8 * rise) +
      4 * rise ** 1.4 * Math.sin(elapsed * .75 + y * .008);
    const rx = Math.cos(turnAngle) * x + Math.sin(turnAngle) * z;
    const rz = -Math.sin(turnAngle) * x + Math.cos(turnAngle) * z;
    x = rx; y -= 528;
    const ty = Math.cos(tilt) * y - Math.sin(tilt) * rz;
    z = Math.sin(tilt) * y + Math.cos(tilt) * rz;
    y = ty + 528 - lift;
    const perspective = 1100 / (1100 - z);
    const originX = .5 + x * perspective / (worldH * aspect);
    const originY = .5 + (y - 408) * perspective / worldH;
    if (card.hidden) card.hidden = false;
    // Move a real plane from behind the wrapping paper toward the viewer.
    // The scene depth buffer keeps the paper in front of the emerging card.
    const startZ = -35, endZ = 420;
    const startPerspective = 1100 / (1100 - startZ);
    const endPerspective = 1100 / (1100 - endZ);
    const startX = (originX - .5) * worldH * aspect / startPerspective;
    const startY = 408 + (originY - .5) * worldH / startPerspective;
    const endY = 408 + (.82 - .5) * worldH / endPerspective;
    const widthPixels = Math.min(390, canvas.clientWidth * .86, canvas.clientHeight * .65);
    const width = widthPixels / canvas.clientHeight * worldH / endPerspective;
    giftPose = {
      center: [startX * (1 - progress), startY + (endY - startY) * progress,
        startZ + (endZ - startZ) * progress],
      size: [width, width * 234 / 408],
      pitch: -1.15 * (1 - progress)
    };
    if (raw === 1 && !cardFocused) {
      cardFocused = true;
      card.focus({ preventScroll: true });
    }
  }
  function resize() {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    aspect = w / h;
    worldH = Math.max(640, 386 / aspect);
    // Keep the full bouquet visible on narrow screens.
    cols = Math.max(1, Math.min(Math.floor(maxTexture / 3), Math.round(w / 5.5)));
    rows = Math.max(1, Math.min(Math.floor(maxTexture / 5), Math.round(h / 6.1)));
    release(sceneTarget); release(cellTarget);
    sceneTarget = target(cols * 3, rows * 5, true);
    cellTarget = target(cols, rows, false);
    pixelScale = sceneTarget.h / worldH;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    render();
  }
  function use(p) { gl.useProgram(p.p); }
  function f(p, n, v) { gl.uniform1f(p.loc(n), v); }
  function common(p) {
    f(p, 'worldH', worldH); f(p, 'aspect', aspect); f(p, 'time', elapsed);
    f(p, 'turnAngle', turnAngle); f(p, 'lift', lift); f(p, 'tilt', tilt); f(p, 'paperOpen', paperOpen);
  }
  function bindTexture(tex, unit, p, name) {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(p.loc(name), unit);
  }
  function screen() {
    gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function glows(list, tint, size) {
    fillSources(list);
    use(glow); common(glow);
    gl.uniform4fv(glow.loc('sources[0]'), sources);
    gl.uniform3fv(glow.loc('tint'), tint);
    f(glow, 'pixelScale', pixelScale); f(glow, 'sizeFactor', size);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.POINTS, 0, Math.min(64, list.length));
  }
  function render() {
    if (lost || !sceneTarget) return;
    updateTimeline();
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneTarget.fb);
    gl.viewport(0, 0, sceneTarget.w, sceneTarget.h);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    use(ground); common(ground); screen();
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    use(points); common(points);
    f(points, 'pointSize', Math.max(1.6, 1.65 * pixelScale));
    gl.bindVertexArray(vao); gl.drawArrays(gl.POINTS, 0, count);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    gl.depthMask(false);
    glows(scenePoints.lights, [1, .47, .10], 20);
    glows(scenePoints.stars, [.85, .93, 1], 18);
    gl.disable(gl.BLEND); gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
    use(snow); f(snow, 'time', elapsed); f(snow, 'aspect', aspect); f(snow, 'pixelScale', pixelScale);
    gl.bindVertexArray(empty); gl.drawArrays(gl.POINTS, 0, 1150);

    gl.bindFramebuffer(gl.FRAMEBUFFER, cellTarget.fb);
    gl.viewport(0, 0, cols, rows);
    use(cells);
    bindTexture(sceneTarget.tex, 0, cells, 'scene'); bindTexture(wordTex, 1, cells, 'words');
    gl.uniform2i(cells.loc('grid'), cols, rows);
    gl.uniform2i(cells.loc('sceneSize'), sceneTarget.w, sceneTarget.h);
    gl.uniform4i(cells.loc('edges'), 124, 45, 47, 92);
    screen();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    use(glyph);
    bindTexture(cellTarget.tex, 0, glyph, 'cells'); bindTexture(atlas, 1, glyph, 'atlas');
    gl.uniform2i(glyph.loc('grid'), cols, rows);
    screen();
    if (giftPose) drawGift();
  }
  function drawGift() {
    giftInk.clearRect(0, 0, 408, 234);
    for (const layer of giftLayers) giftInk.drawImage(layer, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, giftTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, giftCanvas);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    use(gift);
    bindTexture(giftTexture, 0, gift, 'giftTexture');
    bindTexture(sceneTarget.depthTex, 1, gift, 'sceneDepth');
    gl.uniform3fv(gift.loc('giftCenter'), giftPose.center);
    gl.uniform2fv(gift.loc('giftSize'), giftPose.size);
    f(gift, 'giftPitch', giftPose.pitch);
    f(gift, 'worldH', worldH); f(gift, 'aspect', aspect);
    gl.uniform2f(gift.loc('viewport'), canvas.width, canvas.height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND);
  }
  function tick(now) {
    if (!previous || now - previous >= 32) {
      elapsed = (now - startTime) / 1000;
      previous = now; render();
    }
    raf = requestAnimationFrame(tick);
  }
  function animate() {
    cancelAnimationFrame(raf); previous = 0;
    if ((!motion.matches || manualPlayback) && !document.hidden && !lost) raf = requestAnimationFrame(tick);
    else render();
  }
  document.querySelector('#replay').addEventListener('click', () => {
    startTime = performance.now(); elapsed = 0; manualPlayback = true;
    cardRequest = null; cardFocused = false; card.hidden = true; readButton.hidden = true;
    render(); animate();
  });
  readButton.addEventListener('click', () => {
    if (cardRequest) return;
    if (motion.matches && !manualPlayback) {
      cardRequest = { reduced: true };
    } else {
      const current = freeRotation(elapsed), tau = Math.PI * 2;
      const target = current.angle < .15 ? 0 : Math.ceil(current.angle / tau) * tau;
      const distance = Math.max(0, target - current.angle);
      const duration = Math.max(1.1, Math.min(4.2, distance / 1.3 + .65));
      cardRequest = {
        at: elapsed, angle: current.angle, target, duration,
        velocity: Math.min(current.velocity, 3 * distance / duration)
      };
    }
    readButton.hidden = true;
    render();
  });
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', animate);
  motion.addEventListener('change', animate);
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault(); lost = true; cancelAnimationFrame(raf);
    status.hidden = false; status.textContent = 'Çizim yeniden hazırlanıyor…';
  });
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  resize(); animate(); status.hidden = true;
}

loadGeometry().then(start).catch(error => {
  console.error(error);
  status.hidden = false;
  status.textContent = import.meta.env.DEV ? error.message : error.message.includes('WebGL 2') ? error.message :
    'Sahne açılamadı. Sayfayı yenileyip tekrar deneyin.';
});
