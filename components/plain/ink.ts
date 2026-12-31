/**
 * Ink floating on water. The portrait is never redrawn: a small fluid carries a map that says, for
 * every spot, which spot of the portrait has drifted there. The pointer drags the water, the water
 * drags the map, and the ink finds its way home.
 *
 * public/ripple-ink.mp4 holds the portrait as the distance to the nearest edge of ink, so a line
 * stays a sharp line however far it is pulled.
 */

import { travel } from "@/lib/motion";

const FLOW = 144;
const DRIFT = 320;

const vertex = `#version 300 es
in vec2 at; out vec2 uv;
void main(){ uv = at * .5 + .5; gl_Position = vec4(at, 0., 1.); }`;

const head = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 uv; out vec4 o; uniform vec2 cell; uniform float dt; uniform vec2 shape;
`;

/* Speeds are in widths of the picture a second. \`shape\` turns them into steps across the texture. */
const programs = {
  carry: `uniform sampler2D flow; uniform sampler2D what; uniform float fade;
void main(){ o = texture(what, uv - texture(flow, uv).xy * dt * shape) * fade; }`,

  /* The map is carried like everything else, and picks up the step it was carried by. */
  drift: `uniform sampler2D flow; uniform sampler2D map; uniform float home; uniform float seed; uniform float calm;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
void main(){
  vec2 step = texture(flow, uv).xy * dt;
  vec2 at = uv - step * shape;
  vec2 d = texture(map, at).xy;
  /* As the water calms down, small folds even out first. */
  vec2 e = cell * 1.5;
  vec2 round = (texture(map, at + vec2(e.x, 0)).xy + texture(map, at - vec2(e.x, 0)).xy
    + texture(map, at + vec2(0, e.y)).xy + texture(map, at - vec2(0, e.y)).xy) * .25;
  d = mix(d, round, calm) - step;
  /* Not everywhere at the same speed: some patches let go sooner than others. */
  float own = .45 + 1.2 * noise(uv * 3.6 + seed);
  /* Pulled far, it gives more and more resistance, so nothing tears or folds hard. */
  float far = length(d);
  d *= exp(-dt * (home * own + 9. * smoothstep(.07, .2, far)));
  o = vec4(d, 0., 1.);
}`,

  /* A stick through water: near its path the water takes on its speed. */
  stir: `uniform sampler2D flow; uniform vec2 from; uniform vec2 to; uniform vec2 push; uniform float wide;
void main(){
  vec2 p = uv / shape, a = from / shape, b = to / shape, ab = b - a;
  float along = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-7), 0., 1.);
  vec2 off = p - a - ab * along;
  float near = exp(-dot(off, off) / (wide * wide));
  vec2 now = texture(flow, uv).xy;
  o = vec4(mix(now, push, near * near * .3 + near * .45), 0., 1.);
}`,

  /* Ink that is away from home is taken back by the water, and the water takes on just the speed that
     brings it there. A push would build up speed and carry the ink past its place. */
  pull: `uniform sampler2D flow; uniform sampler2D map; uniform float strength;
void main(){
  vec2 v = mix(texture(flow, uv).xy, texture(map, uv).xy * 1.5, 1. - exp(-dt * strength));
  o = vec4(v, 0., 1.); }`,

  /* Both look at the water over a few cells, so it rolls in wide smooth curls and never shivers. */
  curl: `uniform sampler2D flow;
void main(){
  vec2 e = cell * 3.;
  float l = texture(flow, uv - vec2(e.x, 0)).y, r = texture(flow, uv + vec2(e.x, 0)).y;
  float b = texture(flow, uv - vec2(0, e.y)).x, t = texture(flow, uv + vec2(0, e.y)).x;
  o = vec4((r - l - t + b) / 6., 0., 0., 1.); }`,

  swirl: `uniform sampler2D flow; uniform sampler2D curl; uniform float strength;
void main(){
  vec2 e = cell * 5.;
  float l = texture(curl, uv - vec2(e.x, 0)).x, r = texture(curl, uv + vec2(e.x, 0)).x;
  float b = texture(curl, uv - vec2(0, e.y)).x, t = texture(curl, uv + vec2(0, e.y)).x, c = texture(curl, uv).x;
  vec2 f = vec2(abs(t) - abs(b), abs(l) - abs(r)); f /= length(f) + .004;
  o = vec4(texture(flow, uv).xy + f * c * strength * dt, 0., 1.); }`,

  spread: `uniform sampler2D flow;
void main(){
  float l = texture(flow, uv - vec2(cell.x, 0)).x, r = texture(flow, uv + vec2(cell.x, 0)).x;
  float b = texture(flow, uv - vec2(0, cell.y)).y, t = texture(flow, uv + vec2(0, cell.y)).y;
  o = vec4(.5 * (r - l + t - b), 0., 0., 1.); }`,

  press: `uniform sampler2D pressure; uniform sampler2D spread;
void main(){
  float l = texture(pressure, uv - vec2(cell.x, 0)).x, r = texture(pressure, uv + vec2(cell.x, 0)).x;
  float b = texture(pressure, uv - vec2(0, cell.y)).x, t = texture(pressure, uv + vec2(0, cell.y)).x;
  o = vec4((l + r + b + t - texture(spread, uv).x) * .25, 0., 0., 1.); }`,

  level: `uniform sampler2D flow; uniform sampler2D pressure;
void main(){
  float l = texture(pressure, uv - vec2(cell.x, 0)).x, r = texture(pressure, uv + vec2(cell.x, 0)).x;
  float b = texture(pressure, uv - vec2(0, cell.y)).x, t = texture(pressure, uv + vec2(0, cell.y)).x;
  vec2 edge = smoothstep(vec2(0.), vec2(.06), uv) * smoothstep(vec2(0.), vec2(.06), 1. - uv);
  o = vec4((texture(flow, uv).xy - .5 * vec2(r - l, t - b)) * edge.x * edge.y, 0., 1.); }`,

  /* The same fades as in the clip itself, so a still portrait looks the same either way. */
  show: `uniform sampler2D map; uniform sampler2D ink; uniform vec2 mapSize; uniform vec3 tint;
vec2 drift(vec2 p){
  vec2 q = p * mapSize - .5, i = floor(q), f = q - i;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
  vec2 w12 = w1 + w2, a = (i - .5) / mapSize, b = (i + .5 + w2 / w12) / mapSize, c = (i + 2.5) / mapSize;
  return texture(map, vec2(a.x, b.y)).xy * w0.x * w12.y + texture(map, vec2(b.x, a.y)).xy * w12.x * w0.y
    + texture(map, b).xy * w12.x * w12.y + texture(map, vec2(c.x, b.y)).xy * w3.x * w12.y
    + texture(map, vec2(b.x, c.y)).xy * w12.x * w3.y
    + (1. - (w0.x * w12.y + w12.x * w0.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y)) * texture(map, b).xy;
}
float ease(float x){ x = clamp(x, 0., 1.); return x * x * (3. - 2. * x); }
void main(){
  vec2 p = uv + drift(uv) * shape;
  float s = (texture(ink, vec2(p.x, 1. - p.y)).r * 255. - 128.) / 127. * 8.;
  vec2 q = vec2(p.x, 1. - p.y);
  float far = ease((length(vec2((q.x - .5) / .5, (q.y - .4915) / .5085)) - .55) / .45);
  float low = ease((q.y - .7288) / .2542);
  float gone = 1. - (1. - far) * (1. - low);
  s -= 1.7 * gone;
  float soft = max(fwidth(s), .35);
  float dark = clamp(s / soft + .5, 0., 1.) * pow(1. - gone, 1.15);
  vec2 rim = smoothstep(vec2(0.), vec2(.05), uv) * smoothstep(vec2(0.), vec2(.05), 1. - uv);
  o = vec4(tint, 1.) * dark * rim.x * rim.y;
}`,
};

type Name = keyof typeof programs;
type Sheet = { texture: WebGLTexture; frame: WebGLFramebuffer; w: number; h: number };
type Pair = { now: Sheet; next: Sheet };

/** Starts the ink on a canvas. Null where the browser can't, and then the plain clip plays. */
export function startInk(canvas: HTMLCanvasElement, video: HTMLVideoElement, ready: () => void) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!context) return null;
  const gl: WebGL2RenderingContext = context;
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float"))
    return null;

  const shader = (type: number, source: string) => {
    const made = gl.createShader(type)!;
    gl.shaderSource(made, source);
    gl.compileShader(made);
    if (!gl.getShaderParameter(made, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(made) ?? "shader");
    return made;
  };
  const built = {} as Record<
    Name,
    { program: WebGLProgram; at: (n: string) => WebGLUniformLocation | null }
  >;
  const sheet = (w: number, h: number): Sheet => {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw new Error("no float textures");
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { texture, frame, w, h };
  };

  const tall = canvas.height / canvas.width;
  const rows = (w: number) => Math.round(w * tall);
  let flow: Pair, map: Pair, pressure: Pair, curl: Sheet, spread: Sheet;
  const ink = gl.createTexture();
  try {
    for (const name of Object.keys(programs) as Name[]) {
      const program = gl.createProgram()!;
      gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, head + programs[name]));
      gl.bindAttribLocation(program, 0, "at");
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(program) ?? "program");
      const places = new Map<string, WebGLUniformLocation | null>();
      built[name] = {
        program,
        at: (n) => {
          if (!places.has(n)) places.set(n, gl.getUniformLocation(program, n));
          return places.get(n)!;
        },
      };
    }
    const pair = (w: number): Pair => ({ now: sheet(w, rows(w)), next: sheet(w, rows(w)) });
    flow = pair(FLOW);
    map = pair(DRIFT);
    pressure = pair(FLOW);
    curl = sheet(FLOW, rows(FLOW));
    spread = sheet(FLOW, rows(FLOW));
  } catch {
    return null;
  }
  gl.bindTexture(gl.TEXTURE_2D, ink);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);

  let passed = 0;
  const run = (
    name: Name,
    to: Sheet | null,
    textures: Record<string, WebGLTexture | null>,
    numbers: Record<string, number | number[]> = {},
  ) => {
    const { program, at } = built[name];
    gl.useProgram(program);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to?.frame ?? null);
    const [w, h] = to ? [to.w, to.h] : [canvas.width, canvas.height];
    gl.viewport(0, 0, w, h);
    gl.uniform2f(at("cell"), 1 / w, 1 / h);
    gl.uniform2f(at("shape"), 1, 1 / tall);
    gl.uniform1f(at("dt"), passed);
    Object.entries(textures).forEach(([key, texture], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(at(key), i);
    });
    for (const [key, value] of Object.entries(numbers))
      if (typeof value === "number") gl.uniform1f(at(key), value);
      else if (value.length === 2) gl.uniform2f(at(key), value[0], value[1]);
      else gl.uniform3f(at(key), value[0], value[1], value[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const swap = (pair: Pair) => {
    [pair.now, pair.next] = [pair.next, pair.now];
  };
  const wipe = (one: Sheet) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, one.frame);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };

  /** Strokes since the last frame, in parts of the picture, up being up. */
  let strokes: { from: [number, number]; to: [number, number]; speed: [number, number] }[] = [];
  /** Seconds since the water was last touched. After a while the ink is home and nothing runs. */
  let still = Infinity;
  let seed = 0;
  let hasInk = false;

  const settled = () => still > 7.5;

  function move(seconds: number) {
    passed = seconds;
    for (const { from, to, speed } of strokes) {
      const fast = Math.hypot(...speed);
      // A slow finger hardly moves the water. A flick takes it along.
      const grip = 0.2 + 0.42 * Math.min(1, fast / 2.4) ** 1.3;
      const most = Math.min(1, 2.1 / Math.max(fast, 1e-4)) * grip;
      run(
        "stir",
        flow.next,
        { flow: flow.now.texture },
        {
          from,
          to,
          push: [speed[0] * most, speed[1] * most],
          wide: 0.05 + 0.012 * Math.min(1, fast / 3),
        },
      );
      swap(flow);
      if (settled()) seed = Math.random() * 40;
      still = 0;
    }
    strokes = [];
    still += seconds;
    if (settled()) return;

    run("curl", curl, { flow: flow.now.texture });
    run("swirl", flow.next, { flow: flow.now.texture, curl: curl.texture }, { strength: 16 });
    swap(flow);
    // The way home begins slowly too.
    const waited = travel(Math.max(0, still - 0.2) / 3);
    run(
      "pull",
      flow.next,
      { flow: flow.now.texture, map: map.now.texture },
      { strength: 5 * waited },
    );
    swap(flow);
    run("spread", spread, { flow: flow.now.texture });
    for (let k = 0; k < 18; k++) {
      run("press", pressure.next, { pressure: pressure.now.texture, spread: spread.texture });
      swap(pressure);
    }
    run("level", flow.next, { flow: flow.now.texture, pressure: pressure.now.texture });
    swap(flow);
    run(
      "carry",
      flow.next,
      { flow: flow.now.texture, what: flow.now.texture },
      { fade: Math.exp(-seconds * 2.2) },
    );
    swap(flow);
    const late = Math.max(0, still - 3.5);
    run(
      "drift",
      map.next,
      { flow: flow.now.texture, map: map.now.texture },
      {
        home: 0.1 + 0.8 * waited + late * 1.6,
        seed,
        calm: Math.min(0.5, 0.02 + 0.3 * waited + late),
      },
    );
    swap(map);
    if (settled()) [flow.now, flow.next, map.now, map.next, pressure.now].forEach(wipe);
  }

  function look() {
    if (video.readyState < 2) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, ink);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    if (!hasInk) {
      hasInk = true;
      requestAnimationFrame(ready);
    }
  }
  function show() {
    if (!hasInk) return;
    run(
      "show",
      null,
      { map: map.now.texture, ink },
      {
        mapSize: [map.now.w, map.now.h],
        tint: [26 / 255, 26 / 255, 26 / 255],
      },
    );
  }

  let frame = 0;
  let last = 0;
  let shown = -1;
  let on = false;
  const tick = (now: number) => {
    const seconds = last ? Math.min(now - last, 40) / 1000 : 1 / 60;
    last = now;
    const busy = !settled() || strokes.length > 0;
    // Two halves, so a quick stroke doesn't jump over the water it should have dragged.
    if (busy)
      for (let k = 0; k < (seconds > 0.012 ? 2 : 1); k++) move(seconds / (seconds > 0.012 ? 2 : 1));
    const fresh = video.currentTime !== shown;
    if (fresh) {
      shown = video.currentTime;
      look();
    }
    if (busy || fresh) show();
    frame = on ? requestAnimationFrame(tick) : 0;
  };

  return {
    /** The pointer went from one place to another, both in parts of the picture, in so many seconds. */
    stroke(from: [number, number], to: [number, number], seconds: number) {
      const time = Math.max(seconds, 0.004);
      strokes.push({
        from: [from[0], 1 - from[1]],
        to: [to[0], 1 - to[1]],
        speed: [(to[0] - from[0]) / time, (-(to[1] - from[1]) * tall) / time],
      });
    },
    run(yes: boolean) {
      on = yes;
      if (on && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    },
    resize: show,
    stop() {
      on = false;
      cancelAnimationFrame(frame);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
