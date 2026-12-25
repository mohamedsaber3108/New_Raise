import * as THREE from "three";

import { COUNT, FORMATIONS, ROWS, seeded } from "./formations";

// A fleet of 81 felucca sails on the Nile. The journey runs 0..4: the sails leave their boats (0)
// and build Giza's pyramid (1), Cairo's rosette (2), Alexandria's lighthouse (3) and the falling arrow (4).
const PYRAMID_Z = -26;
export const LAST_STOP = FORMATIONS.length;
// Sky at every stop: [horizon, middle]
const SKIES: [number[], number[]][] = [
  [[0.97, 0.52, 0.22], [0.5, 0.15, 0.11]],
  [[0.66, 0.2, 0.1], [0.17, 0.055, 0.05]],
  [[0.09, 0.33, 0.35], [0.035, 0.1, 0.15]],
  [[0.36, 0.5, 0.56], [0.09, 0.18, 0.29]],
  [[0.72, 0.21, 0.13], [0.21, 0.06, 0.055]],
];

const SKY = /* glsl */ `
  uniform float uP; uniform vec3 uHorizon, uMiddle;
  const vec3 SUN = vec3(0.2, 0.045, -0.978);
  vec3 sky(vec3 d) {
    float h = max(d.y, 0.0);
    vec3 top     = vec3(0.043, 0.036, 0.036);
    vec3 c = mix(uHorizon, uMiddle, smoothstep(0.0, 0.17, h));
    c = mix(c, top, smoothstep(0.08, 0.46, h));
    float s = max(dot(normalize(d), SUN), 0.0);
    c += vec3(1.0, 0.55, 0.25) * pow(s, 60.0) * 0.45 * (1.0 - uP * 0.7);
    c = mix(c, vec3(1.0, 0.86, 0.62), smoothstep(0.99925, 0.99945, s) * (1.0 - uP) * 0.95);
    return c;
  }`;

const SAIL_VERT = /* glsl */ `
  attribute vec3 aBary; attribute vec3 aFrom; attribute vec4 aLook, aTone, aA0, aA1, aA2, aA3; attribute vec2 aB0, aB1, aB2, aB3;
  uniform float uTime, uP, uStop, uMirror, uWind, uFlip;
  varying vec3 vBary, vColor; varying float vP, vShade, vY;
  vec3 tone(float t) {
    if (t < 0.5) return vec3(0.965, 0.58, 0.263);
    if (t < 1.5) return vec3(0.8, 0.255, 0.153);
    if (t < 2.5) return vec3(0.95, 0.957, 0.945);
    if (t < 3.5) return vec3(0.17, 0.64, 0.61);
    if (t < 4.5) return vec3(0.16, 0.36, 0.6);
    return vec3(1.0, 0.8, 0.46);
  }
  vec2 mid(vec4 a, vec2 b) { return (a.xy + a.zw + b) / 3.0; }
  vec2 part(vec4 a, vec2 b) { return (aBary.x * a.xy + aBary.y * a.zw + aBary.z * b - mid(a, b)) * 0.955; }
  void main() {
    float seed = aLook.x, size = aLook.y, delay = aLook.z;
    float k = smoothstep(delay, delay + 0.42, uP);
    // As a sail: tack, peak and clew of a lateen rig, filled by the wind
    vec2 lateen = aBary.x * vec2(-1.05, 0.3) + aBary.y * vec2(0.22, 2.85) + aBary.z * vec2(0.85, 0.42);
    lateen.x += 0.2 * sin(3.14159 * aBary.y) * aBary.z * 2.0;
    float belly = aBary.x * aBary.z * 2.6 + aBary.y * aBary.z * 1.5;
    float gust = sin(uTime * 1.3 + seed * 20.0 + aBary.y * 3.0) * 0.12 + uWind * 0.5;
    vec3 a = vec3(lateen, belly * (0.35 + gust)) * size;
    float heel = sin(uTime * 0.7 + seed * 30.0) * 0.05 - 0.04;
    a.xy = mat2(cos(heel), sin(heel), -sin(heel), cos(heel)) * a.xy;
    float turn = (seed - 0.5) * 0.7;
    a.xz = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * a.xz;
    a.x *= uFlip;
    vec3 from = aFrom; from.x = (from.x + sin(uTime * 0.05 + seed * 9.0) * 0.8) * uFlip;
    from.y += sin(uTime * 0.9 + seed * 12.0) * 0.06 * size;
    // As a stone: one cell of whatever is being built now
    float d2 = delay * 0.9;
    float k2 = smoothstep(d2, d2 + 0.5, uStop - 1.0), k3 = smoothstep(d2, d2 + 0.5, uStop - 2.0), k4 = smoothstep(d2, d2 + 0.5, uStop - 3.0);
    vec2 spot = mix(mix(mix(mid(aA0, aB0), mid(aA1, aB1), k2), mid(aA2, aB2), k3), mid(aA3, aB3), k4);
    vec2 cell = mix(mix(mix(part(aA0, aB0), part(aA1, aB1), k2), part(aA2, aB2), k3), part(aA3, aB3), k4);
    float fly = sin(k2 * 3.14159) + sin(k3 * 3.14159) + sin(k4 * 3.14159);
    vec3 centre = mix(from, vec3(spot, ${PYRAMID_Z.toFixed(1)}), k);
    centre.y += sin(k * 3.14159) * (2.5 + seed * 5.0) + fly * seed * 2.2;
    centre.z += fly * (seed - 0.25) * 9.0;
    float spin = (sin(k * 3.14159) + fly) * (seed - 0.5) * 3.0;
    vec3 p = mix(a, vec3(cell, 0.0), k);
    p.xz = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * p.xz;
    vec3 world = centre + p;
    vY = world.y;
    if (uMirror > 0.5) { world.y = -world.y; world.x += sin(world.y * 3.5 + uTime * 1.6) * 0.09 * (1.0 + abs(world.y) * 0.12); }
    vBary = aBary; vP = k; vShade = belly; vec3 first = tone(aTone.x);
    vec3 built = mix(mix(mix(first, tone(aTone.y), k2), tone(aTone.z), k3), tone(aTone.w), k4) * mix(1.0, 0.9 + seed * 0.14, k2);
    vColor = mix(mix(vec3(0.95, 0.93, 0.88), first, aLook.w), built, k);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }`;

const SAIL_FRAG = /* glsl */ `
  uniform float uMirror, uTime;
  varying vec3 vBary, vColor; varying float vP, vShade, vY;
  void main() {
    // Low sun behind the cloth: warm at the foot, darker where the sail turns away
    float seams = smoothstep(0.46, 0.5, abs(fract(vBary.z * 6.0 + vBary.y * 1.5) - 0.5));
    vec3 cloth = vColor * (0.6 + vShade * 0.5) * mix(vec3(1.0, 0.8, 0.66), vec3(1.0), vBary.y) * (1.0 - seams * 0.13);
    cloth = mix(vec3(0.09, 0.05, 0.04), cloth, smoothstep(0.012, 0.024, vBary.z));
    vec3 stone = vColor * (0.86 + 0.14 * vBary.y);
    vec3 c = mix(cloth, stone, vP);
    float alpha = 1.0;
    if (uMirror > 0.5) alpha = 0.4 * exp(-max(vY, 0.0) * mix(0.32, 0.1, vP));
    gl_FragColor = vec4(c, alpha);
  }`;

export class SailScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  private u = { uTime: { value: 0 }, uP: { value: 0 }, uWind: { value: 0 }, uFlip: { value: 1 }, uStop: { value: 0 }, uHorizon: { value: new THREE.Vector3() }, uMiddle: { value: new THREE.Vector3() } };
  private raf = 0;
  private target = 0;
  private pointer = { x: 0, y: 0, cx: 0, cy: 0 };
  private last = 0;
  private portrait = false;

  constructor(private canvas: HTMLCanvasElement, rtl: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours below are already display values
    this.u.uFlip.value = rtl ? -1 : 1;
    this.build();
    this.resize();
  }

  private build() {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.u,
      vertexShader: "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `${SKY} varying vec3 vD; void main(){ gl_FragColor = vec4(sky(normalize(vD)), 1.0); }`,
    }));
    sky.renderOrder = 0;

    const water = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: this.u, depthWrite: false,
      vertexShader: "varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.0); }",
      fragmentShader: `${SKY} uniform float uTime; varying vec3 vW;
        float wave(vec2 p){ return sin(p.x*1.1+uTime*.8)*.5 + sin(p.y*2.3-uTime*1.1+p.x*.6)*.5 + sin(p.x*3.7-p.y*4.9+uTime*1.7)*.28 + sin(p.y*9.0+p.x*2.0+uTime*2.2)*.16; }
        void main(){
          vec3 v = normalize(vW - cameraPosition); float dist = length(vW - cameraPosition);
          vec2 p = vW.xz * 0.55; float e = 0.06; float fade = 1.0 / (1.0 + dist * 0.035);
          vec2 g = vec2(wave(p+vec2(e,0.))-wave(p-vec2(e,0.)), wave(p+vec2(0.,e))-wave(p-vec2(0.,e))) / (2.0*e);
          vec3 nrm = normalize(vec3(-g.x*.05*fade, 1.0, -g.y*.07*fade));
          vec3 r = reflect(v, nrm); r.y = abs(r.y);
          float f = 0.16 + 0.84 * pow(1.0 - max(dot(-v, nrm), 0.0), 3.0);
          vec3 c = mix(vec3(.028,.022,.022), sky(r) * .82, f);
          float glint = pow(max(dot(r, SUN), 0.0), 220.0);
          c += vec3(1.0,.62,.3) * glint * .8 * (1.0 - uP * .75);
          gl_FragColor = vec4(c, 1.0);
        }`,
    }));
    water.renderOrder = 1;

    // One subdivided triangle, positioned by barycentric weights
    const n = 9, bary: number[] = [], index: number[] = [], at: Record<string, number> = {};
    for (let i = 0, id = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { at[`${i},${j}`] = id++; bary.push((n - i - j) / n, i / n, j / n); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) {
      index.push(at[`${i},${j}`], at[`${i},${j + 1}`], at[`${i + 1},${j}`]);
      if (j < n - i - 1) index.push(at[`${i},${j + 1}`], at[`${i + 1},${j + 1}`], at[`${i + 1},${j}`]);
    }
    const geo = new THREE.InstancedBufferGeometry();
    geo.instanceCount = COUNT;
    geo.setIndex(index);
    geo.setAttribute("aBary", new THREE.Float32BufferAttribute(bary, 3));
    geo.setAttribute("position", new THREE.Float32BufferAttribute(bary, 3));

    const from: number[] = [], look: number[] = [];
    // The closest boats are placed by hand so they never sit behind the headline
    const near = [[4.4, 2, 1.12], [8.6, -5, 1.2], [1.9, -10, 1.0], [12.5, -13, 1.15], [6.2, -17, 1.1], [-9.5, -24, 1.05]];
    let i = 0;
    for (let row = 0; row < ROWS; row++) {
      const cells = 2 * (ROWS - row) - 1;
      for (let c = 0; c < cells; c++, i++) {
        const s1 = seeded(i), s2 = seeded(i + 200), s3 = seeded(i + 400);
        const order = (i * 37) % COUNT; // spread neighbours across the river
        const spot = near[order];
        const z = spot ? spot[1] : -22 - Math.pow((order - near.length) / (COUNT - near.length), 1.3) * 105;
        const x = spot ? spot[0] : (s1 - 0.5) * (22 + Math.abs(z) * 1.05);
        from.push(x, 0, z);
        look.push(s2, spot ? spot[2] : 0.95 + s3 * 0.45, 0.06 + (row / ROWS) * 0.34 + s1 * 0.12, seeded(i + 600) > 0.62 ? 1 : 0);
      }
    }
    const inst = (name: string, data: number[], size: number) => geo.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(data), size));
    inst("aFrom", from, 3); inst("aLook", look, 4);
    FORMATIONS.forEach((f, k) => { inst(`aA${k}`, f.flatMap((t) => t.p.slice(0, 4)), 4); inst(`aB${k}`, f.flatMap((t) => t.p.slice(4)), 2); });
    inst("aTone", Array.from({ length: COUNT }, (_, k) => FORMATIONS.map((f) => f[k].tone)).flat(), 4);

    const sails = (mirror: number) => {
      const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
        uniforms: { ...this.u, uMirror: { value: mirror } }, vertexShader: SAIL_VERT, fragmentShader: SAIL_FRAG,
        // transparent on both passes: three.js draws opaque meshes first, which would put reflections over the sails
        side: THREE.DoubleSide, transparent: true, depthTest: !mirror, depthWrite: !mirror,
      }));
      m.frustumCulled = false;
      m.renderOrder = mirror ? 2 : 4;
      return m;
    };

    // Hulls stay on the river and slip out of sight as their sails leave
    const hull = new THREE.Shape();
    hull.moveTo(-1.35, 0.42); hull.quadraticCurveTo(-0.2, 0.16, 1.15, 0.36); hull.quadraticCurveTo(0.95, -0.1, 0.4, -0.12);
    hull.lineTo(-0.6, -0.12); hull.quadraticCurveTo(-1.15, -0.05, -1.35, 0.42);
    const hullGeo = new THREE.InstancedBufferGeometry();
    const shape = new THREE.ShapeGeometry(hull, 10);
    hullGeo.index = shape.index; hullGeo.setAttribute("position", shape.getAttribute("position"));
    hullGeo.setAttribute("aFrom", geo.getAttribute("aFrom")); hullGeo.setAttribute("aLook", geo.getAttribute("aLook"));
    hullGeo.instanceCount = COUNT;
    const hulls = new THREE.Mesh(hullGeo, new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.DoubleSide, transparent: true,
      vertexShader: `attribute vec3 aFrom; attribute vec4 aLook; uniform float uTime, uP, uFlip; varying float vA, vY;
        void main(){ float k = smoothstep(aLook.z, aLook.z + .3, uP); vec3 f = aFrom; f.x += sin(uTime*.05 + aLook.x*9.)*.8;
          f.y += sin(uTime*.9 + aLook.x*12.)*.06*aLook.y - k*.7; vec3 p = position*aLook.y; p.x += f.x; p.x *= uFlip; vA = 1. - k; vY = position.y;
          gl_Position = projectionMatrix * viewMatrix * vec4(p.x, p.y + f.y, f.z + .02, 1.); }`,
      fragmentShader: "varying float vA, vY; void main(){ gl_FragColor = vec4(mix(vec3(.06,.035,.03), vec3(.42,.17,.09), smoothstep(.12,.34,vY)), vA); }",
    }));
    hulls.frustumCulled = false;
    hulls.renderOrder = 3;
    this.scene.add(sky, water, sails(1), hulls, sails(0));
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.portrait = w / h < 0.9;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.portrait ? 1.75 : 1.5));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** 0 is the river, 1..4 are the finished formations. */
  setProgress(stop: number) { this.target = Math.min(LAST_STOP, Math.max(0, stop)); }
  setPointer(x: number, y: number) {
    this.u.uWind.value = Math.min(0.6, this.u.uWind.value + Math.abs(x - this.pointer.x) * 0.5);
    this.pointer.x = x; this.pointer.y = y;
  }

  frame(now: number, settle = false) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0);
    this.last = now;
    this.u.uTime.value += dt;
    this.u.uWind.value *= Math.exp(-dt * 1.5);
    const ease = settle ? 1 : 1 - Math.exp(-dt * 6);
    this.u.uStop.value += (this.target - this.u.uStop.value) * ease;
    const stop = this.u.uStop.value, at = Math.min(LAST_STOP - 1, Math.floor(stop)), mix = stop - at;
    this.u.uP.value = Math.min(1, stop);
    ([["uHorizon", 0], ["uMiddle", 1]] as const).forEach(([name, n]) => {
      const a = SKIES[at][n], b = SKIES[at + 1][n];
      this.u[name].value.set(a[0] + (b[0] - a[0]) * mix, a[1] + (b[1] - a[1]) * mix, a[2] + (b[2] - a[2]) * mix);
    });
    this.pointer.cx += (this.pointer.x - this.pointer.cx) * ease * 0.5;
    this.pointer.cy += (this.pointer.y - this.pointer.cy) * ease * 0.5;
    const p = this.u.uP.value, k = p * p * (3 - 2 * p);
    // Portrait screens stand further back so the whole pyramid fits
    const back = this.portrait ? 19 : 6, startX = this.portrait ? 2.6 * this.u.uFlip.value : 0;
    this.camera.position.set(startX * (1 - k) + this.pointer.cx * 0.7, 2.1 + 3.6 * k + this.pointer.cy * 0.25, 12 + back * k);
    this.camera.lookAt(startX * (1 - k) + this.pointer.cx * 0.2, 2.9 + (this.portrait ? 2.4 : 1.6) * k, PYRAMID_Z);
    // Slide the picture down so the finished shapes clear the header, and on phones the text as well
    const { clientWidth: w, clientHeight: h } = this.canvas;
    this.camera.setViewOffset(w, h, 0, -h * k * (this.portrait ? 0.2 : 0.045), w, h);
    this.renderer.render(this.scene, this.camera);
  }

  start() { if (!this.raf) { const loop = (t: number) => { this.raf = requestAnimationFrame(loop); this.frame(t); }; this.raf = requestAnimationFrame(loop); } }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }
  dispose() {
    this.stop();
    this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material)?.dispose?.(); });
    this.renderer.dispose();
  }
}
