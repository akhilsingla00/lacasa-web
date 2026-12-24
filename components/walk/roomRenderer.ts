/*
  Relights a rendered room in the browser.

  The room was rendered once per light source (evening sky, ceiling, lamps, wall glow) and the four
  passes are stored together in one 2 x 2 picture. Light adds up, so mixing the passes here gives the
  same result as rendering the room again: any brightness, any colour, straight away.
  There is one picture for each curtain position.
*/

export type RoomState = {
  ceiling: number;
  lamp: number;
  glow: number;
  /** Wall glow colour, linear RGB. */
  tint: [number, number, number];
  /** 0 closed, 1 open. */
  curtain: number;
  exposure: number;
};

/** Curtain positions 0 (closed) to 8 (open). */
export const POSITIONS = 9;

const VERTEX = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D a, b;
uniform float mixAB, exposure;
uniform vec3 levels, tint;
uniform vec2 crop;
vec3 pass(sampler2D t, vec2 uv, vec2 cell) {
  // Stay half a pixel inside each quarter so neighbours never bleed in.
  vec3 c = texture2D(t, (clamp(uv, .0012, .9988) + cell) * .5).rgb;
  return pow(c, vec3(2.4)) * 3.;
}
vec3 light(sampler2D t, vec2 uv) {
  return pass(t, uv, vec2(0., 0.))
    + pass(t, uv, vec2(1., 0.)) * levels.x
    + pass(t, uv, vec2(0., 1.)) * levels.y
    + pass(t, uv, vec2(1., 1.)) * levels.z * tint;
}
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 uv = (vec2(v.x, 1. - v.y) - .5) * crop + .5;
  vec3 c = light(a, uv);
  if (mixAB > 0.) c = mix(c, light(b, uv), mixAB);
  c *= exposure;
  c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.);
  c = mix(12.92 * c, 1.055 * pow(max(c, 1e-6), vec3(1. / 2.4)) - .055, step(.0031308, c));
  gl_FragColor = vec4(c + (grain(gl_FragCoord.xy) - .5) / 160., 1.);
}`;

export class RoomRenderer {
  private gl: WebGLRenderingContext;
  private textures: (WebGLTexture | null)[] = Array(POSITIONS).fill(null);
  private at: Record<string, WebGLUniformLocation | null> = {};
  private aspect: number;

  /** Returns null where WebGL is not available. */
  static create(canvas: HTMLCanvasElement, aspect: number) {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    return gl ? new RoomRenderer(gl, aspect) : null;
  }

  private constructor(gl: WebGLRenderingContext, aspect: number) {
    this.gl = gl;
    this.aspect = aspect;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    for (const name of ["a", "b", "mixAB", "exposure", "levels", "tint", "crop"]) this.at[name] = gl.getUniformLocation(program, name);
    gl.uniform1i(this.at.a, 0);
    gl.uniform1i(this.at.b, 1);
  }

  setPicture(position: number, image: TexImageSource) {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.textures[position] = texture;
  }

  /** The loaded picture closest to a curtain position. */
  private nearest(position: number) {
    for (let d = 0; d < POSITIONS; d++) {
      if (this.textures[position + d]) return this.textures[position + d];
      if (this.textures[position - d]) return this.textures[position - d];
    }
    return null;
  }

  draw(state: RoomState) {
    const { gl, at } = this;
    const { width, height } = gl.canvas;
    const x = Math.min(Math.max(state.curtain, 0), 1) * (POSITIONS - 1);
    const lower = Math.min(Math.floor(x), POSITIONS - 2);
    const a = this.nearest(lower);
    const b = this.nearest(lower + 1);
    if (!a || !b) return false;
    gl.viewport(0, 0, width, height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, a);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, b);
    // Cover the canvas, like object-fit: cover.
    const box = width / height;
    gl.uniform2f(at.crop, Math.min(1, box / this.aspect), Math.min(1, this.aspect / box));
    gl.uniform1f(at.mixAB, x - lower);
    gl.uniform1f(at.exposure, state.exposure);
    gl.uniform3f(at.levels, state.ceiling, state.lamp, state.glow);
    gl.uniform3f(at.tint, ...state.tint);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
