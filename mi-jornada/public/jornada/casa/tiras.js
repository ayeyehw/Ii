// Las tiras de luz del papel neón (dos por muro: el tubo rosado y la tira cian). Con una RectAreaLight de three por tira,
// poner o quitar el papel cambia la cantidad de luces de la escena y three recompila todos los materiales de la casa: la
// pieza se congela. Además cada pixel paga la cuenta completa de seis luces grandes. Aquí las tiras viajan en uniformes que
// comparten todos los materiales: prenderlas no recompila nada, apagadas no cuestan, y lo que tiñen se ve igual.
//   difuso: la tira es angosta, así que su luz tiene fórmula cerrada (difusa() es la misma cuenta, en JS, para probarla).
//   reflejo: en lo pulido (el piso neón, las molduras), la cuenta exacta de three (LTC); en lo mate, la del difuso.
import * as THREE from 'three';
import {RectAreaLightTexturesLib} from 'three/addons/lights/RectAreaLightTexturesLib.js';

export const MAX_TIRAS = 6;
const GRUESO = 1;                                               // más cerca que su medio alto, la tira ya no crece
const vacios = () => Array.from({length: MAX_TIRAS}, () => new THREE.Vector3());
const U = {uTiras_: {value: 0}, uTiraC_: {value: vacios()}, uTiraE_: {value: vacios()}, uTiraM_: {value: vacios()}, uTiraT_: {value: Array.from({length: MAX_TIRAS}, () => new THREE.Vector4())}, uTiraA_: {value: vacios()}, uTiraB_: {value: vacios()}, uTiraL_: {value: vacios()}, uLtc1_: {value: null}, uLtc2_: {value: null}};

// Una tira desde una RectAreaLight ya ubicada (que no se agrega a la escena): centro, medio ancho, medio alto y color.
export function tiraDe(l) {
  l.updateMatrixWorld(true);
  const giro = new THREE.Matrix4().extractRotation(l.matrixWorld);
  return {
    centro: new THREE.Vector3().setFromMatrixPosition(l.matrixWorld),
    ancho: new THREE.Vector3(l.width / 2, 0, 0).applyMatrix4(giro), alto: new THREE.Vector3(0, l.height / 2, 0).applyMatrix4(giro),
    luz: new THREE.Vector3(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity),
  };
}
// Prende estas tiras en toda la casa (una lista vacía las apaga).
export function prenderTiras(tiras = []) {
  if (tiras.length > MAX_TIRAS) throw new Error('Caben ' + MAX_TIRAS + ' tiras de luz');
  tiras.forEach((t, i) => { U.uTiraC_.value[i].copy(t.centro); U.uTiraA_.value[i].copy(t.ancho); U.uTiraB_.value[i].copy(t.alto); U.uTiraL_.value[i].copy(t.luz);
    // ya calculado para el sombreador: el eje, hacia dónde alumbra (con su alto) y su medio largo
    const L = t.ancho.length(); U.uTiraE_.value[i].copy(t.ancho).divideScalar(L); U.uTiraM_.value[i].copy(t.ancho).cross(t.alto).multiplyScalar(2 / (L * Math.PI)); U.uTiraT_.value[i].set(L, t.alto.lengthSq() * GRUESO, 0, 0);
  });
  U.uTiras_.value = tiras.length;
}
export const tirasPrendidas = () => U.uTiras_.value;

// Cuánto ilumina una tira (0..1, sin su color) un punto p con normal n.
export function difusa(p, n, {centro, ancho, alto}) {
  const L = ancho.length(), e = ancho.clone().divideScalar(L), d = centro.clone().sub(p), k = ancho.clone().cross(alto).dot(d) * 2 / (L * Math.PI);
  if (k <= 0) return 0;                                         // detrás de la tira
  const x = d.dot(e), r = d.addScaledVector(e, -x), r2 = Math.max(r.lengthSq(), alto.lengthSq() * GRUESO), a = x - L, b = x + L, qa = a * a + r2, qb = b * b + r2;
  const c = (a * b + r2) / Math.sqrt(qa * qb), y = Math.abs(c), v = (0.8543985 + (0.4965155 + 0.0145206 * y) * y) / (3.4175940 + (4.1616724 + y) * y) * 2 * Math.PI, g = c > 0 ? v : Math.PI / Math.sqrt(Math.max(1 - c * c, 1e-7)) - v;
  const f = r.multiplyScalar((b / qb - a / qa + g * 2 * L / Math.sqrt(qa * qb)) / (2 * r2)).addScaledVector(e, 0.5 * (1 / qa - 1 / qb)).multiplyScalar(k), l = f.length();
  return Math.max(0, (l * l + f.dot(n)) / (l + 1));
}

const FUNCIONES = /* glsl */`
  uniform int uTiras_; uniform vec4 uTiraT_[${MAX_TIRAS}]; uniform vec3 uTiraC_[${MAX_TIRAS}], uTiraE_[${MAX_TIRAS}], uTiraM_[${MAX_TIRAS}], uTiraA_[${MAX_TIRAS}], uTiraB_[${MAX_TIRAS}], uTiraL_[${MAX_TIRAS}]; uniform sampler2D uLtc1_, uLtc2_;
  vec3 tiraExacta_(vec3 c, vec3 a, vec3 b) {
    vec3 p0 = normalize(c + a - b), p1 = normalize(c - a - b), p2 = normalize(c - a + b), p3 = normalize(c + a + b);
    return LTC_EdgeVectorFormFactor(p0, p1) + LTC_EdgeVectorFormFactor(p1, p2) + LTC_EdgeVectorFormFactor(p2, p3) + LTC_EdgeVectorFormFactor(p3, p0);
  }
  // la integral de una tira angosta: solo dos raíces (el ángulo sale del mismo ajuste que usa LTC)
  float tiraDifusa_(vec3 d, vec3 n, vec3 e, vec4 t, float k) {
    float x = dot(d, e); vec3 r = d - e * x; float r2 = max(dot(r, r), t.y), xa = x - t.x, xb = x + t.x, qa = xa * xa + r2, qb = xb * xb + r2;
    float ia = inversesqrt(qa), ib = inversesqrt(qb), c = (xa * xb + r2) * ia * ib, y = abs(c);
    float v = (0.8543985 + (0.4965155 + 0.0145206 * y) * y) / (3.4175940 + (4.1616724 + y) * y) * 6.2831853, g = c > 0.0 ? v : PI * inversesqrt(max(1.0 - c * c, 1e-7)) - v;
    vec3 f = (r * ((xb * ib * ib - xa * ia * ia + g * 2.0 * t.x * ia * ib) * 0.5 / r2) + e * (0.5 * (ia * ia - ib * ib))) * k;
    float l = length(f); return max((l * l + dot(f, n)) / (l + 1.0), 0.0);
  }
`;
const SUMA = /* glsl */`
  for (int una_ = 0; una_ < min(uTiras_, 1); una_++) {            // un 'if' que se salta de verdad: hay tarjetas que calculan los dos lados
    vec3 tP_ = (vec4(geometryPosition, 0.0) * viewMatrix).xyz + cameraPosition, tN_ = inverseTransformDirection(geometryNormal, viewMatrix);
    vec2 tUv_ = LTC_Uv(geometryNormal, geometryViewDir, material.roughness); vec4 t2_ = texture2D(uLtc2_, tUv_);
    vec3 tF_ = material.specularColor * t2_.x + (vec3(1.0) - material.specularColor) * t2_.y, tDif_ = vec3(0.0), tRef_ = vec3(0.0);
    #ifdef TIRAS_PULIDO
      vec4 t1_ = texture2D(uLtc1_, tUv_); vec3 tV_ = inverseTransformDirection(geometryViewDir, viewMatrix), tT_ = normalize(tV_ - tN_ * dot(tV_, tN_));
      mat3 tM_ = mat3(vec3(t1_.x, 0.0, t1_.y), vec3(0.0, 1.0, 0.0), vec3(t1_.z, 0.0, t1_.w)) * transposeMat3(mat3(tT_, -cross(tN_, tT_), tN_));
    #endif
    for (int i = 0; i < uTiras_; i++) {
      vec3 d_t = uTiraC_[i] - tP_; float k_t = dot(uTiraM_[i], d_t);
      if (k_t <= 0.0) continue;
      float e_t = tiraDifusa_(d_t, tN_, uTiraE_[i], uTiraT_[i], k_t);
      tDif_ += uTiraL_[i] * e_t;
      #ifdef TIRAS_PULIDO
        tRef_ += uTiraL_[i] * LTC_ClippedSphereFormFactor(tiraExacta_(tM_ * d_t, tM_ * uTiraA_[i], tM_ * uTiraB_[i]));
      #endif
    }
    #ifndef TIRAS_PULIDO
      tRef_ = tDif_;
    #endif
    reflectedLight.directDiffuse += material.diffuseColor * tDif_; reflectedLight.directSpecular += tF_ * tRef_;
  }
`;
// Le suma las tiras a un sombreador estándar (dentro de onBeforeCompile). pulido: también refleja las tiras (ver esPulido).
export function sumarTiras(sh, pulido = false) {
  if (!U.uLtc1_.value) { RectAreaLightTexturesLib.init(); U.uLtc1_.value = RectAreaLightTexturesLib.LTC_HALF_1; U.uLtc2_.value = RectAreaLightTexturesLib.LTC_HALF_2; }
  Object.assign(sh.uniforms, U);
  sh.fragmentShader = (pulido ? '#define TIRAS_PULIDO\n' : '') + sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + FUNCIONES)
    .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n' + SUMA);
}
export const esPulido = (m) => m.roughness < 0.58 || !!m.roughnessMap;
// Un material estándar que no pasa por pixelarMundo (la gente, el felpudo) y que igual recibe las tiras.
export function conTiras(m) { m.onBeforeCompile = (sh) => sumarTiras(sh); return m; }
