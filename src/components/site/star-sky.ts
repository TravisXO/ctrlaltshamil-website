/*
  The sky behind the projects page: a full 360 degree view, drawn with plain
  WebGL so the page doesn't need a 3D library. You stand in the middle and the
  camera turns. Everything is placed by direction, so nothing has a distance.
*/

export type Vec3 = [number, number, number];

export interface SkyStar {
  dir: Vec3;
  /** Which constellation it belongs to, and when it lights up (0 to 1). */
  group: number;
  lit: number;
  size: number;
  color: Vec3;
}

export interface SkyLine {
  from: Vec3;
  to: Vec3;
  group: number;
  start: number;
  end: number;
  /** Glowing star lines, or the faint atlas drawing behind them. */
  faint: boolean;
  color: Vec3;
}

export interface Camera {
  /** Radians. Yaw turns right, pitch looks up. */
  yaw: number;
  pitch: number;
  /** Zoom: how many CSS pixels one unit at distance one covers. */
  focal: number;
  /** Moves the centre of the view, from -1 to 1. */
  offsetX: number;
  offsetY: number;
}

/** How much the sky fades out behind the words, from 0 to 1. */
export interface Shade {
  /** Behind a project's text: on the left, or along the bottom. */
  text: number;
  side: "left" | "bottom";
  /** Behind the page's heading, in the middle. */
  heading: number;
}

export interface Sky {
  /**
   * Gets ready a little at a time, so starting never freezes the page. Call it
   * once a frame until it returns true. Throws if the sky can't be drawn.
   */
  prepare(): boolean;
  resize(width: number, height: number, ratio: number): void;
  /** `reveal` is how much of each constellation is drawn, `show` how bright. */
  draw(
    camera: Camera,
    time: number,
    reveal: number[],
    show: number[],
    shade: Shade,
  ): void;
  dispose(): void;
}

const MAX_GROUPS = 8;

export const direction = (yaw: number, pitch: number): Vec3 => [
  Math.sin(yaw) * Math.cos(pitch),
  Math.sin(pitch),
  -Math.cos(yaw) * Math.cos(pitch),
];

/** The camera's right, up and forward directions. */
export function axes(yaw: number, pitch: number): [Vec3, Vec3, Vec3] {
  return [
    [Math.cos(yaw), 0, Math.sin(yaw)],
    [
      -Math.sin(yaw) * Math.sin(pitch),
      Math.cos(pitch),
      Math.cos(yaw) * Math.sin(pitch),
    ],
    direction(yaw, pitch),
  ];
}

export const dot = (a: Vec3, b: Vec3) =>
  a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A point on a flat drawing pinned to the sky at the given direction. */
export function onSky(
  yaw: number,
  pitch: number,
  x: number,
  y: number,
  scale: number,
): Vec3 {
  const [right, up, forward] = axes(yaw, pitch);
  const v = [0, 1, 2].map(
    (i) => forward[i] + (right[i] * x + up[i] * y) * scale,
  ) as Vec3;
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
}

const BAND = `
  // How close a direction is to the middle of the Milky Way.
  const vec3 POLE = normalize(vec3(0.34, 0.86, 0.38));
  float band(vec3 d, float width) {
    float x = dot(d, POLE) / width;
    return exp(-x * x);
  }
`;

const NOISE = `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.17, 0.13));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 6; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 4.1);
      a *= 0.5;
    }
    return v;
  }
`;

const SCREEN = `#version 300 es
  out vec2 vPos;
  void main() {
    vPos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0;
    gl_Position = vec4(vPos, 0.0, 1.0);
  }
`;

// Painted once into a panorama, so the clouds cost nothing while you scroll.
const BAKE = `#version 300 es
  precision highp float;
  in vec2 vPos;
  out vec4 color;
  ${BAND}
  ${NOISE}
  void main() {
    float yaw = vPos.x * 3.14159265, pitch = vPos.y * 1.57079633;
    vec3 d = vec3(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
    vec3 warp = vec3(fbm(d * 2.1), fbm(d * 2.1 + 5.2), fbm(d * 2.1 + 9.7)) - 0.5;
    vec3 q = d + warp * 0.55;
    float wide = band(q, 0.42), core = band(q, 0.15);
    float clouds = fbm(q * 3.2 + 2.0), wisps = fbm(q * 7.5 + warp * 2.0);
    float far = smoothstep(0.48, 0.82, fbm(d * 1.7 + warp + 20.0));

    vec3 violet = vec3(0.62, 0.22, 0.78), pink = vec3(0.89, 0.27, 0.46);
    vec3 orange = vec3(0.98, 0.55, 0.25), indigo = vec3(0.26, 0.16, 0.56);

    vec3 c = vec3(0.046, 0.028, 0.073);
    c += indigo * far * 0.2;
    c += violet * wide * smoothstep(0.28, 0.8, clouds) * 0.42;
    c += pink * wide * smoothstep(0.45, 0.85, wisps) * 0.3;
    c += orange * core * smoothstep(0.32, 0.75, wisps) * 0.36;
    c += vec3(1.0, 0.86, 0.82) * core * core * smoothstep(0.5, 0.85, clouds) * 0.2;
    // Dust lanes down the middle.
    float dust = smoothstep(0.47, 0.64, fbm(q * 5.0 + 40.0));
    c *= 1.0 - 0.72 * dust * core;
    color = vec4(c, 1.0);
  }
`;

const VIEW = `
  uniform mat3 uAxes;   // rows: right, up, forward
  uniform vec2 uFocal;
  uniform vec2 uOffset;
  vec4 place(vec3 d) {
    vec3 v = d * uAxes;
    return vec4(v.xy * uFocal + uOffset * v.z, 0.0, v.z);
  }
`;

const BACKDROP = `#version 300 es
  precision highp float;
  in vec2 vPos;
  out vec4 color;
  uniform mat3 uAxes;
  uniform vec2 uFocal;
  uniform vec2 uOffset;
  uniform sampler2D uSky;
  void main() {
    vec3 d = normalize(uAxes * vec3((vPos - uOffset) / uFocal, 1.0));
    vec2 uv = vec2(atan(d.x, -d.z) / 6.2831853, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265) + 0.5;
    vec3 c = texture(uSky, uv).rgb;
    // A little grain stops dark gradients showing as stripes.
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    color = vec4(c + (grain - 0.5) / 255.0 * 1.5, 1.0);
  }
`;

const DUST_VERTEX = `#version 300 es
  precision highp float;
  ${VIEW}
  layout(location = 0) in vec3 aDir;
  layout(location = 1) in vec2 aLook;  // size, phase
  layout(location = 2) in vec3 aColor;
  uniform float uTime, uRatio;
  out vec4 vColor;
  void main() {
    gl_Position = place(aDir);
    float twinkle = 0.78 + 0.22 * sin(uTime * (0.6 + fract(aLook.y * 7.0) * 1.8) + aLook.y * 6.283);
    gl_PointSize = max(1.5, aLook.x * uRatio);
    vColor = vec4(aColor, twinkle * min(1.0, 0.34 + aLook.x * 0.13));
  }
`;

const DUST_FRAGMENT = `#version 300 es
  precision highp float;
  in vec4 vColor;
  out vec4 color;
  void main() {
    float r = length(gl_PointCoord * 2.0 - 1.0);
    float light = exp(-r * r * 5.0) * smoothstep(1.0, 0.7, r);
    color = vec4(vColor.rgb * vColor.a * light, 1.0);
  }
`;

const STAR_VERTEX = `#version 300 es
  precision highp float;
  ${VIEW}
  layout(location = 0) in vec3 aDir;
  layout(location = 1) in vec3 aLook;  // group, lit at, size
  layout(location = 2) in vec3 aColor;
  uniform float uTime, uRatio, uReveal[${MAX_GROUPS}], uShow[${MAX_GROUPS}];
  out vec3 vColor;
  out float vOn;
  out float vShow;
  out float vBig;
  void main() {
    float p = uReveal[int(aLook.x)];
    vOn = smoothstep(aLook.y - 0.015, aLook.y + 0.02, p);
    float flash = vOn * (1.0 - smoothstep(aLook.y + 0.02, aLook.y + 0.12, p));
    float breathe = 1.0 + 0.06 * sin(uTime * 1.3 + aDir.x * 40.0);
    vBig = step(10.0, aLook.z);
    vShow = uShow[int(aLook.x)];
    vColor = aColor;
    gl_Position = place(aDir);
    gl_PointSize = mix(mix(7.0, 9.0, vBig), aLook.z * 4.0 * breathe * (1.0 + flash * 0.7), vOn) * uRatio;
  }
`;

const STAR_FRAGMENT = `#version 300 es
  precision highp float;
  in vec3 vColor;
  in float vOn;
  in float vShow;
  in float vBig;
  out vec4 color;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p);
    float edge = smoothstep(1.0, 0.55, r);
    float idle = exp(-r * r * 5.0) * 0.55;
    float core = exp(-r * r * mix(60.0, 110.0, vBig)) * 1.7;
    float glow = exp(-r * 5.2) * 0.75;
    vec2 a = abs(p);
    float spikes = (exp(-a.x * 26.0 - a.y * 4.2) + exp(-a.y * 26.0 - a.x * 4.2)) * 0.8 * vBig;
    vec3 lit = vec3(1.0, 0.96, 0.98) * (core + spikes * 0.45) + vColor * (glow + spikes * 0.6);
    color = vec4(mix(vec3(0.9, 0.82, 0.95) * idle, lit, vOn) * edge * vShow, 1.0);
  }
`;

const LINE_VERTEX = `#version 300 es
  precision highp float;
  ${VIEW}
  layout(location = 0) in vec3 aFrom;
  layout(location = 1) in vec3 aTo;
  layout(location = 2) in vec4 aLook;  // group, start, end, faint
  layout(location = 3) in vec3 aColor;
  uniform vec2 uSize;   // in CSS pixels
  uniform float uReveal[${MAX_GROUPS}], uShow[${MAX_GROUPS}];
  out vec3 vColor;
  out vec2 vAt;         // pixels along from the tip, pixels across
  out float vFaint;
  out float vMoving;
  out float vShow;
  void main() {
    float p = clamp((uReveal[int(aLook.x)] - aLook.y) / (aLook.z - aLook.y), 0.0, 1.0);
    vec4 a = place(aFrom), b = place(normalize(mix(aFrom, aTo, p)));
    vColor = aColor;
    vShow = uShow[int(aLook.x)];
    vFaint = aLook.w;
    vMoving = step(p, 0.999);
    if (p <= 0.0 || a.w < 0.08 || b.w < 0.08) {
      gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
      vAt = vec2(0.0);
      return;
    }
    vec2 from = a.xy / a.w * uSize * 0.5, to = b.xy / b.w * uSize * 0.5;
    float len = max(length(to - from), 0.001);
    vec2 along = (to - from) / len, across = vec2(-along.y, along.x);
    float end = float(gl_VertexID & 1), side = float(gl_VertexID >> 1) * 2.0 - 1.0;
    float half_ = mix(9.0, 1.6, vFaint);
    vec2 at = mix(from, to, end) + across * side * half_;
    vAt = vec2((1.0 - end) * len, side * half_);
    gl_Position = vec4(at / (uSize * 0.5), 0.0, 1.0);
  }
`;

const LINE_FRAGMENT = `#version 300 es
  precision highp float;
  in vec3 vColor;
  in vec2 vAt;
  in float vFaint;
  in float vMoving;
  in float vShow;
  out vec4 color;
  void main() {
    float y = abs(vAt.y);
    float core = smoothstep(1.35, 0.35, y);
    vec3 strong = mix(vColor, vec3(1.0), 0.5) * core * 0.85 + vColor * exp(-y * 0.42) * 0.34;
    strong += vec3(1.0) * vMoving * exp(-vAt.x * 0.06) * exp(-y * 0.5);
    strong *= smoothstep(9.0, 6.0, y);
    vec3 faint = vColor * smoothstep(1.4, 0.2, y) * 0.42;
    color = vec4(mix(strong, faint, vFaint) * vShow, 1.0);
  }
`;

// Drawn last: fades the sky to see-through behind words and at its edges, so
// the browser has no shading of its own to lay over a moving picture.
const VEIL = `#version 300 es
  precision highp float;
  in vec2 vPos;
  out vec4 color;
  uniform vec2 uSize;     // in CSS pixels
  uniform float uText, uHeading;
  uniform bool uLeft;
  void main() {
    vec2 at = vPos * 0.5 + 0.5;
    float text = uLeft ? smoothstep(0.64, 0.12, at.x) : smoothstep(0.7, 0.22, at.y);
    float heading = max(0.0, 1.0 - length(vPos * uSize * 0.5 / vec2(768.0, 416.0)));
    float edge = smoothstep(0.0, 0.08, at.y) * smoothstep(1.0, 0.92, at.y);
    color = vec4(0.0, 0.0, 0.0, (1.0 - 0.85 * uText * text) * (1.0 - 0.72 * uHeading * heading) * edge);
  }
`;

function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const made = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(made);
  const found = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!found.has(name)) found.set(name, gl.getUniformLocation(made, name));
    return found.get(name)!;
  };
  return { made, uniform };
}

/** One vertex array from rows of numbers, split into the given columns. */
function rows(
  gl: WebGL2RenderingContext,
  data: number[],
  columns: number[],
  perInstance = false,
) {
  const array = gl.createVertexArray();
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  const width = columns.reduce((a, b) => a + b, 0);
  let offset = 0;
  columns.forEach((size, i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, width * 4, offset * 4);
    if (perInstance) gl.vertexAttribDivisor(i, 1);
    offset += size;
  });
  gl.bindVertexArray(null);
  return { array, count: data.length / width };
}

/** The same scattered stars on every visit, thicker along the Milky Way. */
function scatter(count: number) {
  let seed = 20260601;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const length = Math.hypot(0.34, 0.86, 0.38);
  const pole: Vec3 = [0.34 / length, 0.86 / length, 0.38 / length];
  const tints: Vec3[] = [
    [1, 0.97, 1],
    [1, 0.97, 1],
    [0.86, 0.84, 1],
    [1, 0.86, 0.78],
    [0.97, 0.72, 0.96],
  ];
  const data: number[] = [];
  let made = 0;
  while (made < count) {
    const y = random() * 2 - 1;
    const around = random() * Math.PI * 2;
    const flat = Math.sqrt(1 - y * y);
    const dir: Vec3 = [flat * Math.cos(around), y, flat * Math.sin(around)];
    const near = Math.exp(-((dot(dir, pole) / 0.26) ** 2));
    if (random() > 0.3 + near * 0.7) continue;
    const size = 1.5 + random() ** 14 * 8 + random() * 1.4;
    const tint = tints[Math.floor(random() * tints.length)];
    data.push(...dir, size, random(), ...tint);
    made++;
  }
  return data;
}

/** Starts the sky, or returns null where WebGL isn't available. */
export function createSky(
  canvas: HTMLCanvasElement,
  stars: SkyStar[],
  lines: SkyLine[],
  small: boolean,
): Sky | null {
  const context = canvas.getContext("webgl2", {
    antialias: false,
    powerPreference: "high-performance",
  });
  if (!context) return null;
  const gl = context;

  const bake = program(gl, SCREEN, BAKE);
  const backdrop = program(gl, SCREEN, BACKDROP);
  const dust = program(gl, DUST_VERTEX, DUST_FRAGMENT);
  const star = program(gl, STAR_VERTEX, STAR_FRAGMENT);
  const line = program(gl, LINE_VERTEX, LINE_FRAGMENT);
  const veil = program(gl, SCREEN, VEIL);
  const programs = [bake, backdrop, dust, star, line, veil];
  // Lets the browser get these ready in the background where it can.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");

  const empty = gl.createVertexArray();
  const scattered = rows(gl, scatter(small ? 4200 : 8000), [3, 2, 3]);
  const named = rows(
    gl,
    stars.flatMap((s) => [...s.dir, s.group, s.lit, s.size, ...s.color]),
    [3, 3, 3],
  );
  const drawn = rows(
    gl,
    lines.flatMap((l) => [
      ...l.from,
      ...l.to,
      l.group,
      l.start,
      l.end,
      l.faint ? 1 : 0,
      ...l.color,
    ]),
    [3, 3, 4, 3],
    true,
  );

  // The clouds are painted once, one strip per frame.
  const wide = small ? 1024 : 2048;
  const STRIPS = 16;
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, wide, wide / 2);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const target = gl.createFramebuffer();
  let compiled = false;
  let strip = 0;

  const paint = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    if (strip === 0) {
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
    }
    const height = wide / 2 / STRIPS;
    gl.viewport(0, 0, wide, wide / 2);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, strip * height, wide, height);
    gl.disable(gl.BLEND);
    gl.useProgram(bake.made);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    strip++;
    if (strip === STRIPS) gl.deleteFramebuffer(target);
  };

  const levels = new Float32Array(MAX_GROUPS);
  const bright = new Float32Array(MAX_GROUPS);
  let width = 1;
  let height = 1;
  let ratio = 1;

  return {
    prepare() {
      if (!compiled) {
        const waiting =
          parallel &&
          !gl.isContextLost() &&
          programs.some(
            (p) =>
              !gl.getProgramParameter(p.made, parallel.COMPLETION_STATUS_KHR),
          );
        if (waiting) return false;
        for (const p of programs) {
          if (!gl.getProgramParameter(p.made, gl.LINK_STATUS)) {
            throw new Error(
              gl.getProgramInfoLog(p.made) ?? "Couldn't start the sky",
            );
          }
        }
        compiled = true;
        return false;
      }
      if (strip < STRIPS) paint();
      return strip === STRIPS;
    },
    resize(w, h, r) {
      width = w;
      height = h;
      ratio = r;
      canvas.width = Math.round(w * r);
      canvas.height = Math.round(h * r);
    },
    draw(camera, time, reveal, show, shade) {
      const view = axes(camera.yaw, camera.pitch).flat();
      levels.set(reveal);
      bright.set(show);
      const prepare = ({ made, uniform }: ReturnType<typeof program>) => {
        gl.useProgram(made);
        gl.uniformMatrix3fv(uniform("uAxes"), false, view);
        gl.uniform2f(
          uniform("uFocal"),
          (2 * camera.focal) / width,
          (2 * camera.focal) / height,
        );
        gl.uniform2f(uniform("uOffset"), camera.offsetX, camera.offsetY);
        return uniform;
      };

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.BLEND);
      prepare(backdrop);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);

      let uniform = prepare(dust);
      gl.uniform1f(uniform("uTime"), time);
      gl.uniform1f(uniform("uRatio"), ratio);
      gl.bindVertexArray(scattered.array);
      gl.drawArrays(gl.POINTS, 0, scattered.count);

      uniform = prepare(line);
      gl.uniform2f(uniform("uSize"), width, height);
      gl.uniform1fv(uniform("uReveal"), levels);
      gl.uniform1fv(uniform("uShow"), bright);
      gl.bindVertexArray(drawn.array);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, drawn.count);

      uniform = prepare(star);
      gl.uniform1f(uniform("uTime"), time);
      // Smaller stars where the whole constellation is small.
      gl.uniform1f(
        uniform("uRatio"),
        ratio * Math.min(1, Math.max(0.5, camera.focal / 420)),
      );
      gl.uniform1fv(uniform("uReveal"), levels);
      gl.uniform1fv(uniform("uShow"), bright);
      gl.bindVertexArray(named.array);
      gl.drawArrays(gl.POINTS, 0, named.count);

      gl.blendFunc(gl.ZERO, gl.SRC_ALPHA);
      gl.useProgram(veil.made);
      gl.uniform2f(veil.uniform("uSize"), width, height);
      gl.uniform1f(veil.uniform("uText"), shade.text);
      gl.uniform1f(veil.uniform("uHeading"), shade.heading);
      gl.uniform1i(veil.uniform("uLeft"), shade.side === "left" ? 1 : 0);
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    },
    dispose() {
      for (const p of programs) {
        gl.deleteProgram(p.made);
      }
      for (const v of [scattered, named, drawn]) gl.deleteVertexArray(v.array);
      gl.deleteVertexArray(empty);
      gl.deleteTexture(texture);
    },
  };
}
