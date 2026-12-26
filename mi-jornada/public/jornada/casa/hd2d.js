// Estilo "HD-2D". La pantalla queda en alta resolución, pero cada superficie del mundo se dibuja en
// pixeles cuadrados del mismo tamaño que los del personaje (D pixeles por metro). Cada fragmento lee la luz, el color, las
// texturas y la sombra en el centro de su "pixel del mundo": así la luz sigue siendo de juego moderno y el arte es pixel.
// Más el efecto maqueta (desenfoque arriba y abajo) y una viñeta tibia.
import * as THREE from 'three';
import {sumarTiras, esPulido} from './tiras.js?v=1';

const ARRIBA = /* glsl */`
  vec3 dpx_ = dFdx(vWP_), dpy_ = dFdy(vWP_);
  vec3 nG_ = normalize(cross(dpx_, dpy_)), an_ = abs(nG_), wS_ = vWP_;
  if (an_.x >= an_.y && an_.x >= an_.z) wS_.yz = (floor(vWP_.yz * uD_) + 0.5) / uD_;
  else if (an_.y >= an_.z) wS_.xz = (floor(vWP_.xz * uD_) + 0.5) / uD_;
  else wS_.xy = (floor(vWP_.xy * uD_) + 0.5) / uD_;
  vec3 id_ = floor(wS_ * uD_);
  float fP_ = (1.0 / uD_) / sqrt(max(length(dpx_) * length(dpy_), 1e-12));
  vec3 d_ = wS_ - vWP_; d_ -= nG_ * dot(d_, nG_);
  float a11_ = dot(dpx_, dpx_), a12_ = dot(dpx_, dpy_), a22_ = dot(dpy_, dpy_), det_ = a11_ * a22_ - a12_ * a12_;
  vec2 st_ = det_ > 1e-14 ? vec2(a22_ * dot(dpx_, d_) - a12_ * dot(dpy_, d_), a11_ * dot(dpy_, d_) - a12_ * dot(dpx_, d_)) / det_ : vec2(0.0);
  float lst_ = length(st_); if (lst_ > 4.0) st_ *= 4.0 / lst_;
  #define SNAP_(v) ((v) + st_.x * dFdx(v) + st_.y * dFdy(v))
  #ifdef USE_MAP
    vec2 gMx_ = dFdx(vMapUv) * fP_, gMy_ = dFdy(vMapUv) * fP_;
    vec2 sMap_ = SNAP_(vMapUv);
    #define vMapUv sMap_
  #endif
  #if defined(USE_COLOR_ALPHA)
    vec4 sCol_ = SNAP_(vColor);
    #define vColor sCol_
  #elif defined(USE_COLOR)
    vec3 sCol_ = SNAP_(vColor);
    #define vColor sCol_
  #endif
  #ifdef USE_ROUGHNESSMAP
    vec2 sRou_ = SNAP_(vRoughnessMapUv);
    #define vRoughnessMapUv sRou_
  #endif
  #ifdef USE_METALNESSMAP
    vec2 sMet_ = SNAP_(vMetalnessMapUv);
    #define vMetalnessMapUv sMet_
  #endif
  #ifdef USE_EMISSIVEMAP
    vec2 sEmi_ = SNAP_(vEmissiveMapUv);
    #define vEmissiveMapUv sEmi_
  #endif
  #ifdef USE_AOMAP
    vec2 sAo_ = SNAP_(vAoMapUv);
    #define vAoMapUv sAo_
  #endif
  #ifndef FLAT_SHADED
    vec3 sNor_ = SNAP_(vNormal);
    #define vNormal sNor_
  #endif
`;
const DESPUES_NORMAL = /* glsl */`
  #ifdef USE_NORMALMAP
    vec2 sNm_ = SNAP_(vNormalMapUv);
    #define vNormalMapUv sNm_
  #endif
  vec3 sVp_ = SNAP_(vViewPosition);
  #define vViewPosition sVp_
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    vec4 sDsc_[NUM_DIR_LIGHT_SHADOWS];
    #pragma unroll_loop_start
    for (int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i++) { sDsc_[i] = SNAP_(vDirectionalShadowCoord[i]); }
    #pragma unroll_loop_end
    #define vDirectionalShadowCoord sDsc_
  #endif
  #if defined(USE_SHADOWMAP) && NUM_POINT_LIGHT_SHADOWS > 0
    vec4 sPsc_[NUM_POINT_LIGHT_SHADOWS];
    #pragma unroll_loop_start
    for (int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i++) { sPsc_[i] = SNAP_(vPointShadowCoord[i]); }
    #pragma unroll_loop_end
    #define vPointShadowCoord sPsc_
  #endif
`;

// Grano: cada pixel del mundo varía un poco su color, como una textura pintada a mano.
const GRANO = /* glsl */`
  { float h_ = fract(sin(dot(id_, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    float h2_ = fract(sin(dot(id_, vec3(39.346, 11.135, 83.155))) * 24634.6345);
    diffuseColor.rgb *= 1.0 + (h_ - 0.5) * uGrano_;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.03, 1.0, 0.96), (h2_ - 0.5) * 2.0 * uGrano_ * 4.0); }
`;
// Escalones: la luz baja en pasos (pocos tonos por octava), como el sombreado del pixel art.
const ESCALONES = /* glsl */`
  { float l_ = max(dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)), 1e-5);
    float q_ = exp2(floor(log2(l_) * uPasos_ + 0.5) / uPasos_);
    outgoingLight *= q_ / l_; }
`;
let GRANO_V = 0.07, PASOS_V = 5;
// Pone todos los materiales estándar del mundo en pixeles de 1/D metros. Salta lo marcado con userData.sinPixel.
export function pixelarMundo(scene, D, {grano = 0.07, pasos = 5} = {}) {
  GRANO_V = grano; PASOS_V = pasos;
  const hechos = new Set();
  scene.traverse((o) => {
    if (!o.isMesh || o.userData.sinPixel) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || hechos.has(m) || m.userData.hd2d || !(m.isMeshStandardMaterial)) continue;
      hechos.add(m); m.userData.hd2d = true;               // marcado: se puede volver a llamar tras cambiar materiales
      // las texturas se leen una vez por pixel del mundo: sin mipmaps (con el uv por bloques, los mipmaps dejan costuras)
      for (const k of ['roughnessMap', 'metalnessMap', 'normalMap', 'emissiveMap', 'aoMap']) {
        // las texturas pintadas a un pixel por pixel del mundo (magFilter Nearest) se leen sin mezclar vecinos
        const t = m[k], f = t && t.magFilter === THREE.NearestFilter ? THREE.NearestFilter : THREE.LinearFilter;
        if (t && t.minFilter !== f) { t.minFilter = f; t.generateMipmaps = false; t.needsUpdate = true; }
      }
      const prev = m.onBeforeCompile, pulido = esPulido(m);
      m.onBeforeCompile = (sh, r) => {
        prev?.call(m, sh, r);
        sh.uniforms.uD_ = {value: D};
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP_;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvWP_ = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP_;\nuniform float uD_, uGrano_, uPasos_;')
          .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + ARRIBA)
          .replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'textureGrad( map, vMapUv, gMx_, gMy_ )'))
          .replace('#include <color_fragment>', '#include <color_fragment>\n' + GRANO)
          .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n' + DESPUES_NORMAL)
          .replace('#include <opaque_fragment>', ESCALONES + '\n#include <opaque_fragment>');
        sumarTiras(sh, pulido);
        sh.uniforms.uGrano_ = {value: GRANO_V}; sh.uniforms.uPasos_ = {value: PASOS_V};
      };
      m.customProgramCacheKey = () => 'hd2d' + D + (pulido ? '|pulido' : '');
      m.needsUpdate = true;
    }
  });
}

// Relieve para el personaje plano: normales que se abultan desde su borde, así la lámpara lo ilumina de un lado.
export function relieveSprite(canvas) {
  const w = canvas.width, h = canvas.height, src = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const a = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[(y * w + x) * 4 + 3] / 255;
  // distancia al borde (hasta 3 px) como altura
  const alt = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!a(x, y)) continue; let d = 3;
    for (let r = 1; r <= 3 && d === 3; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && !a(x + i, y + j)) d = Math.min(d, r - 1);
    alt[y * w + x] = Math.sqrt(d / 3);
  }
  const H = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : alt[y * w + x];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = (H(x - 1, y) - H(x + 1, y)) * 1.4, ny = (H(x, y + 1) - H(x, y - 1)) * 1.4, l = Math.hypot(nx, ny, 1), k = (y * w + x) * 4;
    im.data[k] = (nx / l * 0.5 + 0.5) * 255; im.data[k + 1] = (ny / l * 0.5 + 0.5) * 255; im.data[k + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
}

// Efecto maqueta: nítido en una franja alrededor del personaje, desenfocado arriba y abajo. Más viñeta y un tono tibio.
export const MAQUETA = {
  uniforms: {tDiffuse: {value: null}, res: {value: new THREE.Vector2(1, 1)}, foco: {value: 0.4}, banda: {value: 0.16}, radio: {value: 7}, vig: {value: 0.22}, tibio: {value: 0.05}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec2 res; uniform float foco, banda, radio, vig, tibio; varying vec2 vUv;
    void main(){
      float dy = vUv.y - foco; float k = smoothstep(banda, banda + 0.42, abs(dy) * (dy > 0.0 ? 1.0 : 1.25));
      float r = k * radio; vec3 acc = vec3(0.0);
      for (int i = 0; i < 24; i++) { float an = float(i) * 2.39996; float rr = sqrt((float(i) + 0.5) / 24.0) * r; acc += texture2D(tDiffuse, vUv + vec2(cos(an), sin(an)) * rr / res).rgb; }
      vec3 c = acc / 24.0;
      vec2 q = vUv - 0.5; c *= 1.0 - vig * dot(q * vec2(1.0, 1.4), q * vec2(1.0, 1.4)) * 2.2;
      c = mix(c, c * vec3(1.06, 1.0, 0.9), tibio * 4.0);
      gl_FragColor = vec4(c, 1.0); }`,
};
