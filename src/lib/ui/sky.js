// The sky and floor of the hero scene in raw WebGL (no library): the app's panoramas, a
// sunset by day and an aurora at night. One full-screen triangle;
// the fragment shader casts a ray per pixel with the same projection CSS uses for the
// monitors, so the horizon and the monitors' light on the floor line up with them.
// It draws only when something changes (the view turns, a monitor moves, the theme).
const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `
precision mediump float;
uniform vec2 uSize;      // canvas size in CSS px
uniform vec2 uOrigin;    // perspective origin in CSS px
uniform float uP;        // perspective distance in CSS px
uniform float uR;        // monitor distance
uniform float uYaw;      // view yaw, radians, positive = looking right
uniform float uDark;     // 1 night aurora, 0 sunset
uniform float uMon[5];   // monitor azimuths, radians
uniform float uScale;    // device pixel ratio used for the canvas
float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 q){ float s = 0.0, a = 0.5; for (int k = 0; k < 4; k++){ s += a*n(q); q *= 2.03; a *= 0.5; } return s; }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uSize.y*uScale - gl_FragCoord.y) / uScale;
  vec3 d = normalize(vec3((px.x - uOrigin.x)/uP, (uOrigin.y - px.y)/uP, -1.0));
  float az = atan(d.x, -d.z) + uYaw;
  float el = asin(d.y);
  vec3 col;
  if (el >= 0.0) {
    // sky
    vec3 night = mix(vec3(0.071, 0.188, 0.239), vec3(0.027, 0.047, 0.094), smoothstep(0.0, 0.55, el));
    // aurora: curtains whose base wanders with azimuth, streaked vertically
    float base = 0.16 + 0.08*sin(az*1.7 + 1.3) + 0.05*fbm(vec2(az*2.0, 3.0));
    float curtain = smoothstep(base - 0.02, base + 0.03, el) * (1.0 - smoothstep(base + 0.05, base + 0.42, el));
    float streak = 0.45 + 0.55*fbm(vec2(az*28.0, el*1.5));
    float band = smoothstep(0.25, 0.85, fbm(vec2(az*1.3 + 4.0, 0.7)));
    vec3 aur = mix(vec3(0.20, 0.86, 0.62), vec3(0.36, 0.55, 0.95), smoothstep(base + 0.1, base + 0.4, el));
    night += aur * curtain * streak * band * 0.55;
    // stars
    vec2 sg = vec2(az*150.0, el*150.0);
    vec2 cell = floor(sg);
    vec2 off = fract(sg) - 0.5 - (vec2(h(cell + 7.1), h(cell + 3.3)) - 0.5) * 0.6;
    float st = step(0.985, h(cell)) * smoothstep(0.12, 0.0, length(off)) * smoothstep(0.05, 0.3, el);
    night += vec3(st) * 0.7;
    // sunset
    vec3 dusk = mix(vec3(0.97, 0.84, 0.68), vec3(0.56, 0.69, 0.90), smoothstep(0.0, 0.6, el));
    float sun = exp(-pow(length(vec2((az + 0.55)*0.9, el - 0.03)), 2.0) * 60.0);
    dusk += vec3(1.0, 0.78, 0.45) * sun * 0.5;
    dusk = mix(dusk, dusk*vec3(1.0, 0.95, 0.92), fbm(vec2(az*3.0, el*12.0))*0.25*smoothstep(0.05, 0.25, el));
    col = mix(dusk, night, uDark);
  } else {
    // floor at eye height 0.6 R; each monitor lights a pool below itself
    float t = (0.6*uR) / max(-d.y, 1e-3);
    vec2 fp = vec2(d.x, -d.z) * t;
    float c = cos(uYaw), s = sin(uYaw);
    fp = vec2(c*fp.x + s*fp.y, -s*fp.x + c*fp.y);
    float pool = 0.0;
    for (int k = 0; k < 5; k++){
      vec2 m = vec2(sin(uMon[k]), cos(uMon[k])) * uR * 0.8;
      vec2 q = fp - m;
      pool += exp(-dot(q, q) / (uR*uR*0.03));
    }
    vec3 floorN = vec3(0.039, 0.063, 0.118) + vec3(0.17, 0.33, 0.70) * pool * 0.55;
    vec3 floorD = vec3(0.84, 0.86, 0.91) + vec3(0.12, 0.07, -0.04) * pool * 0.8;
    col = mix(floorD, floorN, uDark);
    // fade into the horizon haze
    vec3 haze = mix(vec3(0.95, 0.86, 0.75), vec3(0.06, 0.16, 0.21), uDark);
    col = mix(col, haze, exp(-(-el)*22.0) * 0.8);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

/**
 * Draws the sky behind the scene; returns { draw } for scene.js, or null without WebGL.
 * @param {HTMLElement} scene
 * @param {{ yaw: number, P: number, R: number, oy: number, cx: number, mons: { th: number }[] }} S
 */
export function init(scene, S) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  // Without a graphics card (software rendering: a virtual machine, a server, a test
  // browser) the shader would stall the page; the CSS gradient sky stays instead.
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (/swiftshader|llvmpipe|softpipe|software/i.test(renderer)) return null;
  const sh = (/** @type {number} */ type, /** @type {string} */ src) => { const o = /** @type {WebGLShader} */ (gl.createShader(type)); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) ?? 'shader'); return o; };
  const prog = /** @type {WebGLProgram} */ (gl.createProgram());
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (/** @type {string} */ k) => gl.getUniformLocation(prog, k);
  const U = { uSize: u('uSize'), uOrigin: u('uOrigin'), uP: u('uP'), uR: u('uR'), uYaw: u('uYaw'), uDark: u('uDark'), uMon: u('uMon'), uScale: u('uScale') };
  scene.prepend(canvas);
  scene.classList.add('has-sky');

  const isDark = () => getComputedStyle(document.documentElement).colorScheme.includes('dark');
  let queued = false;
  const draw = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const w = scene.clientWidth, h = scene.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uSize, w, h);
      gl.uniform2f(U.uOrigin, S.cx, S.oy); // the horizon, where the monitors stand
      gl.uniform1f(U.uP, S.P);
      gl.uniform1f(U.uR, S.R);
      gl.uniform1f(U.uYaw, (S.yaw * Math.PI) / 180);
      gl.uniform1f(U.uDark, isDark() ? 1 : 0);
      gl.uniform1f(U.uScale, dpr);
      const az = new Float32Array(5);
      S.mons.slice(0, 5).forEach((m, k) => { az[k] = (m.th * Math.PI) / 180; });
      gl.uniform1fv(U.uMon, az);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  };
  new ResizeObserver(draw).observe(scene);
  draw();
  return { draw };
}
