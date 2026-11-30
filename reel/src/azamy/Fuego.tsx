import React, { useLayoutEffect, useRef } from "react";

// Fuego procedural en WebGL (ruido fbm con deformación). Determinista por tiempo:
// mismo `t` → mismo cuadro, así Remotion puede renderizarlo y el loop queda perfecto.
const FRAG = `
precision highp float;
uniform vec2 R; uniform float T; uniform float L; uniform float I; uniform float H;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float v=0., a=.5; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<6;i++){ v+=a*noise(p); p=m*p; a*=.5; } return v; }
vec2 capas(vec2 q, float t){
  float w = fbm(vec2(q.x*1.8, q.y*1.3 - t*.9));
  float n = fbm(vec2(q.x*4.2 + w*1.8, q.y*2.8 - t*2.6));
  float d = fbm(vec2(q.x*9. + n*2., q.y*6. - t*4.));
  return vec2(n, d);
}
void main(){
  vec2 q = gl_FragCoord.xy / R.y;           // x en proporción, y 0 abajo → 1 arriba
  float t = mod(T, L);
  // Dos tiempos mezclados conservando el contraste (loop perfecto sin que el fuego se "lave")
  float a = t / L;
  vec2 c = (capas(q, t) - .5) * (1. - a) + (capas(q, t - L) - .5) * a;
  c = c / sqrt((1. - a)*(1. - a) + a*a);
  float base = 1. - q.y / H;
  float f = base*1.4 - .45 + c.x*1.45*(.3 + q.y) + c.y*.45;
  f = clamp(f, 0., 1.);
  f = pow(f, 1.25) * I;
  vec3 col = vec3(1., .22, .03)*smoothstep(.02,.42,f) + vec3(0., .42, .12)*smoothstep(.3,.72,f) + vec3(0., .28, .42)*smoothstep(.66,1.,f);
  col *= smoothstep(0., .12, f) * 1.05;
  gl_FragColor = vec4(col, 1.);
}`;
const VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }";

export const Fuego: React.FC<{ t: number; loop?: number; intensidad?: number; altura?: number; style?: React.CSSProperties; width: number; height: number }> = ({ t, loop = 4, intensidad = 1, altura = 1, style, width, height }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{ g: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null> } | null>(null);
  useLayoutEffect(() => {
    const c = ref.current!;
    if (!gl.current) {
      const g = c.getContext("webgl", { preserveDrawingBuffer: true, antialias: false })!;
      const sh = (type: number, src: string) => { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) || "shader"); return s; };
      const pr = g.createProgram()!; g.attachShader(pr, sh(g.VERTEX_SHADER, VERT)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(pr); g.useProgram(pr);
      const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      const loc = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      gl.current = { g, u: Object.fromEntries(["R", "T", "L", "I", "H"].map((n) => [n, g.getUniformLocation(pr, n)])) };
    }
    const { g, u } = gl.current;
    g.viewport(0, 0, width, height);
    g.uniform2f(u.R, width, height); g.uniform1f(u.T, t); g.uniform1f(u.L, loop); g.uniform1f(u.I, intensidad); g.uniform1f(u.H, altura);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }, [t, loop, intensidad, altura, width, height]);
  return <canvas ref={ref} width={width} height={height} style={{ display: "block", width, height, ...style }} />;
};
