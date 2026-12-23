import './style.css';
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
    let rb;
    if (depth) {
      rb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('WebGL çizim alanı oluşturulamadı.');
    }
    return { fb, tex, w, h, rb };
  }
  function release(t) {
    if (!t) return;
    gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex);
    if (t.rb) gl.deleteRenderbuffer(t.rb);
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

  const sources = new Float32Array(64 * 4);
  function fillSources(list) {
    sources.fill(0);
    list.slice(0, 64).forEach((s, i) => sources.set([...s.p, s.phase], i * 4));
  }
  let sceneTarget, cellTarget, cols = 1, rows = 1, aspect = 1, worldH = 686;
  let pixelScale = 1, elapsed = 0, previous = 0, raf = 0, lost = false;
  const maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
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
  }
  function tick(now) {
    if (!previous || now - previous >= 32) {
      if (previous) elapsed += Math.min((now - previous) / 1000, .1);
      previous = now; render();
    }
    raf = requestAnimationFrame(tick);
  }
  function animate() {
    cancelAnimationFrame(raf); previous = 0;
    if (!motion.matches && !document.hidden && !lost) raf = requestAnimationFrame(tick);
    else render();
  }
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


