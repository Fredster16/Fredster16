// The key: one first-person story, three render styles. Everything is a pure function of time.
const DUR = 24, W = 0.75, DZ = -5.2;
const CAPS = [
  [0.7, 3.2, 'My key still worked.'],
  [4.6, 6.3, 'The photos were still up.'],
  [6.5, 8.2, 'Just not me.'],
  [9.2, 11.2, 'She was home.'],
  [13.4, 16.2, 'Two plates.\nThere used to be three.'],
  [17.2, 18.8, 'She looked at me.'],
  [18.9, 20.5, 'Then through me.'],
  [22.95, 24.1, 'THE KEY']
];
const STYLES = {
  disc: { fps: 15, font: '400 PXpx VT323, monospace', size: 92, cap: '#e9ecd2',
    fog: [0x0c1a1a, 3, 13], hemi: [0x5f8a86, 0x1a1512, 0.55], hall: [0x9fd0c0, 4.5], lamp: [0xffc36b, 9], fill: 0.35,
    pal: { wall:'#7d8a6a', low:'#4e5a48', floor:'#6a4b34', trim:'#a39f86', wood:'#5b3626', carpet:'#6d2f33', door:'#a8a184', coatA:'#33405e', coatB:'#5a4a2e', frame:'#2e211a', rad:'#b5b8a8', skin:'#c99275', sleeve:'#34456b', key:'#e0bd55', hair:'#3b2218', top:'#8f4a4a', table:'#8b5a36', plate:'#e6e4d4', cab:'#7f9a92', kwall:'#b59f6c', dark:'#14100e', eye:'#0d0a0a', white:'#e8e4d4', ceil:'#6f705c' } },
  ink: { fps: 12, font: '400 PXpx "Special Elite", "Courier New", serif', size: 70, cap: '#f4efe4',
    fog: [0x000000, 4, 14], hemi: [0xffffff, 0x222222, 0.22], hall: [0xffffff, 3.4], lamp: [0xff1208, 15], fill: 0.5,
    pal: { wall:'#8c8c8c', low:'#4a4a4a', floor:'#5c5c5c', trim:'#e8e8e8', wood:'#3a3a3a', carpet:'#2a2a2a', door:'#dcdcdc', coatA:'#1c1c1c', coatB:'#2c2c2c', frame:'#141414', rad:'#dddddd', skin:'#ffffff', sleeve:'#1d1d1d', key:'#ffffff', hair:'#101010', top:'#383838', table:'#909090', plate:'#ffffff', cab:'#6a6a6a', kwall:'#b0b0b0', dark:'#050505', eye:'#020202', white:'#ffffff', ceil:'#3c3c3c' } },
  clay: { fps: 12, font: '700 PXpx "Gaegu", "Comic Sans MS", cursive', size: 84, cap: '#fff3e2',
    fog: [0x1d1826, 4, 13], hemi: [0x8f86b5, 0x3a2a28, 0.95], hall: [0xb9b4e6, 3], lamp: [0xffb877, 5], fill: 0.4,
    pal: { wall:'#5d6f8c', low:'#7a4f5f', floor:'#8a5a44', trim:'#d9c8b4', wood:'#6e4036', carpet:'#a4553f', door:'#c9b79c', coatA:'#c28a35', coatB:'#3d6660', frame:'#8a5a3c', rad:'#ddd2c4', skin:'#e0a184', sleeve:'#3c5585', key:'#e8b93c', hair:'#6b2f22', top:'#4f8078', table:'#a8683f', plate:'#f2e8d8', cab:'#7d9a86', kwall:'#c98f6b', dark:'#2a1d22', eye:'#1a1214', white:'#fbf4e8', ceil:'#4c5470' } }
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const track = (K, t) => {
  if (t <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) {
    const a = K[i - 1], b = K[i], u = ease((t - a[0]) / (b[0] - a[0]));
    return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
  }
  return K[K.length - 1].slice(1);
};
//            t     x     y     z      yaw   pitch
const CAM = [[0, 0, 1.6, 0.35, 0, -0.1], [2.2, 0, 1.6, 0.2, 0, -0.1], [4.2, -0.05, 1.6, -1.3, -0.25, -0.05],
  [5.2, -0.3, 1.58, -1.85, -1.5, -0.02], [7.9, -0.05, 1.56, -1.88, -1.55, -0.02], [9, 0, 1.6, -2.1, -0.1, -0.05],
  [11.3, 0, 1.6, -4.2, 0, -0.08], [12, 0, 1.6, -4.25, 0, -0.08], [13.7, 0.04, 1.58, -5.3, 0, -0.2],
  [16, 0.04, 1.55, -5.4, 0, -0.22], [20.5, 0, 1.45, -5.85, 0, -0.17], [21, 0, 1.45, -5.85, 0, -0.2], [21.7, 0, 1.45, -5.85, 0, -0.42], [24, 0, 1.45, -5.85, 0, -0.42]];
//             t    x      y      z     rx
const HAND = [[0, 0.02, -0.02, 0, 0], [2.4, 0.02, -0.02, 0, 0], [3.4, 0.03, -0.08, 0, 0], [4.3, 0.04, -0.09, 0, 0], [5, 0.1, -0.42, 0, 0],
  [8.6, 0.1, -0.42, 0, 0], [9.6, 0.03, -0.09, 0, 0], [11.4, 0.03, -0.08, 0, 0], [12.1, -0.02, 0.05, -0.16, -0.25], [12.9, -0.06, 0.03, -0.2, -0.25],
  [13.9, 0.08, -0.4, 0, 0], [20.9, 0.08, -0.4, 0, 0], [20.95, 0, 0, 0, 0], [24, 0, 0, 0, 0]];

function build(id) {
  const S = STYLES[id], P = S.pal, clay = id === 'clay', disc = id === 'disc', ink = id === 'ink';
  const scene = new THREE.Scene(); scene.background = new THREE.Color(S.fog[0]); scene.fog = new THREE.Fog(...S.fog);
  const boil = { value: 0 }, mats = {};
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const tex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    if (disc) { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; }
    return t;
  };
  const speck = (g, w, h, a) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = rnd(); g.fillStyle = v > .5 ? `rgba(255,255,230,${a * rnd()})` : `rgba(0,0,0,${a * 1.6 * rnd()})`; g.fillRect(x, y, 1, 1); } };
  const pixel = name => tex(32, 32, (g, w, h) => {
    g.fillStyle = P[name]; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.28)';
    if (name === 'wall') for (let i = 0; i < 32; i += 8) { g.fillRect(i, 0, 1, 32); for (let j = 0; j < 32; j += 8) { g.fillStyle = 'rgba(140,40,40,.5)'; g.fillRect(i + 4, j + (i % 16 ? 4 : 1), 2, 2); g.fillStyle = 'rgba(0,0,0,.28)'; } }
    if (name === 'floor' || name === 'table') for (let i = 0; i < 32; i += 8) { g.fillRect(i, 0, 1, 32); g.fillRect(i, (i * 5) % 32, 8, 1); }
    if (name === 'kwall') for (let i = 0; i < 32; i += 8) { g.fillRect(i, 0, 1, 32); g.fillRect(0, i, 32, 1); }
    if (name === 'low') for (let i = 0; i < 32; i += 6) g.fillRect(i, 0, 1, 32);
    speck(g, w, h, .16);
  });
  let bump;
  if (clay) {
    bump = tex(256, 256, (g, w, h) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 26, a = g.createRadialGradient(x, y, 0, x, y, r), k = rnd() > .5 ? 255 : 0; a.addColorStop(0, `rgba(${k},${k},${k},.22)`); a.addColorStop(1, `rgba(${k},${k},${k},0)`); g.fillStyle = a; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      for (let i = 0; i < 16; i++) { const x = rnd() * w, y = rnd() * h; g.strokeStyle = 'rgba(0,0,0,.16)'; for (let r = 3; r < 17; r += 3) { g.beginPath(); g.ellipse(x, y, r, r * 1.4, i, 0, 5); g.stroke(); } }
    }); bump.colorSpace = THREE.NoColorSpace;
  }
  const patch = (m, amp = .0035) => {
    m.customProgramCacheKey = () => id + amp; m.onBeforeCompile = s => {
      if (disc) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        if (gl_Position.w > .25) { vec2 g = vec2(108., 192.); gl_Position.xy = floor(gl_Position.xy / gl_Position.w * g + .5) / g * gl_Position.w; }`);
      if (clay) { s.uniforms.boil = boil;
        // edge-on faces can break the bump maths: fall back to the plain normal, and cap stray values
        s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float nn = dot(normal, normal); if (!(nn > .5 && nn < 1.5)) normal = nonPerturbedNormal; }`)
          .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          { float s0 = dot(gl_FragColor.rgb, vec3(1.)); if (!(s0 >= 0. && s0 < 40.)) gl_FragColor.rgb = diffuse * .05; }`); s.vertexShader = 'uniform float boil;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 q = position * 9. + boil * 1.7; transformed += normal * ${amp} * (sin(q.x * 1.7 + q.y) + sin(q.y * 2.1 + q.z) + sin(q.z * 1.9 + q.x));`); }
    };
    return m;
  };
  const M = n => mats[n] ||= patch(clay
    ? n === 'key' ? new THREE.MeshStandardMaterial({ color: P[n], roughness: .45 }) : new THREE.MeshLambertMaterial({ color: P[n], bumpMap: bump, bumpScale: 1.6 })
    : disc ? new THREE.MeshLambertMaterial({ map: pixel(n) }) : new THREE.MeshLambertMaterial({ color: P[n], side: THREE.DoubleSide }), ['key', 'skin', 'white', 'eye'].includes(n) ? .0006 : .0035);

  const planar = (g, k) => {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { if (clay) { u.setXY(i, (p.getX(i) + p.getZ(i) * .7) / k, (p.getY(i) + p.getZ(i) * .6) / k); continue; } const a = [n.getX(i), n.getY(i), n.getZ(i)].map(Math.abs), m = a.indexOf(Math.max(...a));
      u.setXY(i, (m === 0 ? p.getZ(i) : p.getX(i)) / k, (m === 1 ? p.getZ(i) : p.getY(i)) / k); }
  };
  const round = (w, h, d, r) => {
    const g = new THREE.BoxGeometry(w, h, d, 6, 6, 6), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2];
    const R = Math.min(r, ...H.map(v => v * .95)), v = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const q = [0, 1, 2].map(a => { const s = H[a], k = Math.round((p.getComponent(i, a) / s + 1) * 3); return [-s, -s + R * .35, -s + R, 0, s - R, s - R * .35, s][k]; });
      c.set(...q.map((x, a) => clamp(x, -H[a] + R, H[a] - R))); v.set(...q).sub(c).normalize();
      n.setXYZ(i, v.x, v.y, v.z); c.addScaledVector(v, R); p.setXYZ(i, c.x, c.y, c.z);
    }
    return g;
  };
  const add = (g, m, par, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (par || scene).add(o); return o; };
  const box = (w, h, d, m, x, y, z, par, r = .03) => { const g = clay ? round(w, h, d, r) : new THREE.BoxGeometry(w, h, d); planar(g, disc ? .7 : .8); return add(g, m, par, x, y, z); };
  const ball = (r, m, x, y, z, par, sx = 1, sy = 1, sz = 1) => { const o = add(clay ? new THREE.SphereGeometry(r, 22, 16) : disc ? new THREE.SphereGeometry(r, 7, 5) : new THREE.IcosahedronGeometry(r, 1), m, par, x, y, z); o.scale.set(sx, sy, sz); return o; };
  const limb = (a, b, r1, r2, m, par, caps = true) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), n = clay ? 16 : disc ? 5 : 7;
    const o = add(new THREE.CylinderGeometry(r2, r1, L, n), m, par); o.position.copy(A).lerp(B, .5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    if (caps) { ball(r1 * (disc ? .95 : 1), m, ...a, par); ball(r2 * (disc ? .95 : 1), m, ...b, par); }
    return o;
  };

  // ---- hallway
  box(3.2, .1, 7, 'floor', -.3, -.05, -2, null, .01);
  box(.55, .02, 4.6, 'carpet', .02, .012, -2.4, null, .01);
  box(.1, 2.6, 7, 'wall', W + .05, 1.3, -1.9, null, .01);
  box(.03, .85, 6.5, 'low', W - .01, .43, -1.95, null, .01); box(.05, .05, 6.5, 'trim', W - .02, .88, -1.95);
  box(.04, .16, 6.5, 'trim', W - .03, .08, -1.95);
  box(1.6, .1, 7, 'ceil', 0, 2.55, -2, null, .01);
  box(.1, 4.2, 7, 'wall', -1.72, 2.1, -2, null, .01);
  box(3, 4.2, .1, 'wall', -.4, 2.1, 1.45, null, .01);
  box(.1, 2.6, 1.7, 'wall', -W - .05, 1.3, -4.4, null, .01); box(.04, .16, 1.55, 'trim', -W + .02, .08, -4.4);
  const N = 11, sz = -.75, sd = .255, sh = .205;
  for (let i = 0; i < N; i++) {
    const z = sz - sd * (i + .5), top = sh * (i + 1);
    box(.86, sh, sd + .03, 'wood', -1.2, top - sh / 2, z); box(.56, .02, sd + .05, 'carpet', -1.2, top + .01, z, null, .01);
    box(.06, top, sd + .004, 'low', -W - .03, top / 2, z, null, .004);
    for (const o of [.25, .75]) box(.03, .82, .03, 'trim', -W - .03, top + .41 + (o - .5) * .1, sz - sd * (i + o), null, .012);
  }
  const rail = box(.075, .06, Math.hypot(sd * N, sh * N) + .1, 'wood', -W - .03, sh * (N / 2 + .5) + .85, sz - sd * N / 2); rail.rotation.x = Math.atan2(sh, sd);
  box(.11, 1.22, .11, 'wood', -W - .03, .61, sz + .06); ball(.075, 'wood', -W - .03, 1.28, sz + .06);
  // coats
  box(.03, .08, .9, 'wood', W - .03, 1.86, -.55);
  [['coatA', -.3], ['coatB', -.62], ['sleeve', -.9]].forEach(([m, z], i) => {
    const g = new THREE.Group(); g.position.set(W - .13, 1.82, z); g.rotation.z = -.04; scene.add(g);
    limb([0, 0, 0], [0, -.75 - i * .06, 0], .085, .15, m, g); limb([-.04, -.1, .1], [-.05, -.68, .14], .05, .045, m, g); ball(.09, m, -.03, .01, 0, g, 1, .7, 1.1);
  });
  // radiator
  for (let i = 0; i < 9; i++) box(.07, .55, .075, 'rad', W - .07, .42, -3.4 - i * .09, null, .025);
  // photographs, with the man cut out
  const photo = v => tex(disc ? 34 : 272, disc ? 42 : 336, (g, w, h) => {
    const s = w / 34; g.scale(s, s);
    g.fillStyle = ink ? '#777' : clay ? '#8fa9b0' : '#7f9a8c'; g.fillRect(0, 0, 34, 42); g.fillStyle = ink ? '#444' : clay ? '#7c8a55' : '#4f5f3a'; g.fillRect(0, 30, 34, 12);
    const who = (x, y, r, skin, hair, top, fem) => { g.fillStyle = top; g.beginPath(); g.ellipse(x, y + r * 3.6, r * 1.7, r * 2.6, 0, 0, 7); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(x, y - r * .2, r * 1.22, 0, 7); g.fill(); if (fem) g.fillRect(x - r * 1.2, y - r * .2, r * 2.4, r * 1.7); g.fillStyle = skin; g.beginPath(); g.arc(x, y + r * .2, r * .92, 0, 7); g.fill(); g.fillStyle = P.eye; g.fillRect(x - r * .5, y, 1, 1); g.fillRect(x + r * .3, y, 1, 1); g.fillRect(x - r * .35, y + r * .55, r * .8, .7); };
    if (v !== 1) who(9, 15, 4.6, P.skin, P.hair, P.top, true);
    who(17, 26, 3.6, P.skin, P.hair, ink ? '#ddd' : P.key, false);
    // jagged hole where he stood
    const pts = [[20, 42], [19.5, 31], [21, 23], [23, 20], [21, 15], [22, 9], [25, 6.5], [28.5, 8], [30, 12], [29, 17], [28, 20], [32, 23], [33, 31], [32.5, 42]];
    g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + (v === 2 ? -1 : 0), p[1])); g.closePath(); g.fillStyle = P.dark; g.fill(); g.lineWidth = 1; g.strokeStyle = P.white; g.stroke();
    if (disc) speck(g, 34, 42, .12);
  });
  [[-1.25, 1.62, 1, .3], [-1.9, 1.56, 0, .42], [-2.5, 1.64, 2, .3]].forEach(([z, y, v, w]) => {
    const h = w * 1.23; box(.035, h + .07, w + .07, 'frame', W - .02, y, z);
    const m = patch(clay ? new THREE.MeshStandardMaterial({ map: photo(v), roughness: .8 }) : new THREE.MeshLambertMaterial({ map: photo(v) }));
    const o = add(new THREE.PlaneGeometry(w, h), m, null, W - .046, y, z); o.rotation.y = -Math.PI / 2; o.castShadow = false;
  });
  // ---- doorway and kitchen
  box(1.5, 2.6, .12, 'wall', -1.17, 1.3, DZ, null, .01); box(1.5, 2.6, .12, 'wall', 1.17, 1.3, DZ, null, .01); box(.9, .55, .12, 'wall', 0, 2.33, DZ, null, .01);
  box(.08, 2.1, .18, 'trim', -.45, 1.05, DZ); box(.08, 2.1, .18, 'trim', .45, 1.05, DZ); box(.98, .08, .18, 'trim', 0, 2.09, DZ);
  const door = new THREE.Group(); door.position.set(-.41, 0, DZ - .03); scene.add(door);
  box(.81, 2.03, .045, 'door', .405, 1.02, 0, door, .015);
  for (const x of [.22, .59]) for (const [y, h] of [[1.5, .7], [.55, .62]]) box(.25, h, .06, 'trim', x, y, 0, door, .015);
  ball(.035, 'key', .74, 1, .06, door); ball(.035, 'key', .74, 1, -.06, door);
  box(4, .1, 3.8, 'floor', 0, -.05, -7.1, null, .01); box(4, .1, 3.8, 'ceil', 0, 2.55, -7.1, null, .01);
  box(4, 2.6, .1, 'kwall', 0, 1.3, -8.9, null, .01); box(.1, 2.6, 3.8, 'kwall', -1.95, 1.3, -7.1, null, .01); box(.1, 2.6, 3.8, 'kwall', 1.95, 1.3, -7.1, null, .01);
  box(3.8, .88, .55, 'cab', 0, .44, -8.58); box(3.85, .05, .6, 'table', 0, .9, -8.57);
  for (const x of [-1.4, -.85, .95, 1.5]) { box(.5, .68, .3, 'cab', x, 1.85, -8.7); ball(.02, 'trim', x + .17, 1.6, -8.53); }
  box(.95, .85, .06, 'trim', .03, 1.68, -8.83); box(.38, .7, .07, 'dark', -.18, 1.68, -8.82); box(.38, .7, .07, 'dark', .24, 1.68, -8.82);
  limb([-.55, .93, -8.5], [-.55, 1.12, -8.5], .08, .06, 'top'); box(.2, .28, .15, 'white', .72, 1.06, -8.5);
  // table for two
  const TZ = -7.05; box(1.25, .05, .72, 'table', 0, .74, TZ);
  for (const x of [-.55, .55]) for (const z of [-.28, .28]) box(.055, .72, .055, 'wood', x, .36, TZ + z);
  const plate = (x, z, r) => { add(new THREE.CylinderGeometry(r, r * .7, .02, clay ? 32 : disc ? 9 : 14), 'plate', null, x, .776, z); add(new THREE.CylinderGeometry(r * .62, r * .62, .006, clay ? 32 : disc ? 9 : 14), 'trim', null, x, .789, z); box(.014, .008, .17, 'rad', x - r - .035, .772, z, null, .003); box(.014, .008, .17, 'rad', x + r + .035, .772, z, null, .003); };
  plate(-.02, TZ - .14, .12); plate(-.4, TZ + .08, .09);
  limb([.33, .77, TZ - .05], [.33, .88, TZ - .05], .035, .042, 'white');
  const chair = (x, z, r) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; scene.add(g); box(.4, .04, .4, 'wood', 0, .45, 0, g); for (const a of [-.17, .17]) { box(.04, .45, .04, 'wood', a, .22, .17, g); box(.04, 1, .04, 'wood', a, .5, -.17, g); } for (const y of [.65, .8, .95]) box(.34, .06, .025, 'wood', 0, y, -.17, g); };
  chair(0, -7.75, 0); chair(-.92, TZ + .05, Math.PI / 2);
  // ---- the woman
  const wo = new THREE.Group(); wo.position.set(0, 0, -7.64); scene.add(wo);
  const hs = clay ? 1.3 : ink ? .92 : 1, ny = ink ? 1.17 : 1.1;
  limb([0, .5, 0], [0, .98, 0], .15, ink ? .13 : .165, 'top', wo); limb([-.16, .98, 0], [.16, .98, 0], .07, .07, 'top', wo);
  limb([0, 1, .01], [0, ny + .05, .03], .045, .042, 'skin', wo);
  for (const s of [-1, 1]) { limb([s * .19, .97, .01], [s * .29, .78, .22], .058, .048, 'top', wo); limb([s * .29, .79, .22], [s * .2, .8, .42], .046, .036, 'top', wo); ball(.04, 'skin', s * .18, .8, .46, wo, 1, .6, 1.3); }
  const head = new THREE.Group(); head.position.set(0, ny + .04, .02); wo.add(head); const hd = new THREE.Group(); hd.scale.setScalar(hs); head.add(hd);
  if (disc) box(.17, .21, .18, 'skin', 0, .12, .03, hd); else ball(.105, 'skin', 0, .12, .03, hd, .88, ink ? 1.22 : 1.08, .95);
  ball(.12, 'hair', 0, .155, -.015, hd, .98, 1.05, .95); ball(.06, 'hair', 0, .24, -.1, hd);
  const eyes = new THREE.Group(); hd.add(eyes);
  for (const s of [-1, 1]) {
    limb([s * .088, .18, .05], [s * .1, .01, .045], .03, .018, 'hair', hd);
    if (ink) { ball(.024, 'eye', s * .038, .125, .117, eyes, 1.1, .9, .6); ball(.007, 'white', s * .038, .125, .134, eyes); }
    else if (clay) { ball(.021, 'white', s * .038, .13, .115, eyes, 1, 1.05, .7); ball(.009, 'eye', s * .037, .13, .13, eyes); limb([s * .058, .162, .11], [s * .022, .17, .125], .0055, .005, 'hair', eyes); }
    else { box(.036, .024, .012, 'white', s * .04, .135, .122, eyes); box(.014, .024, .014, 'eye', s * .04, .135, .124, eyes); }
  }
  limb([0, .11, .13], [0, .092, .142], .009, .013, 'skin', hd); limb([-.02, .055, .118], [.02, .055, .118], .005, .005, disc || clay ? 'low' : 'eye', hd);
  // ---- pendant
  limb([0, 2.5, -7], [0, 1.98, -7], .008, .008, 'dark', null, false).castShadow = false;
  const shade = add(new THREE.CylinderGeometry(.05, .2, .17, clay ? 32 : 8, 1, true), new THREE.MeshBasicMaterial({ color: S.lamp[0], side: THREE.DoubleSide }), null, 0, 1.92, -7); shade.castShadow = false;
  const lamp = new THREE.PointLight(S.lamp[0], S.lamp[1], 12, ink ? 1.5 : 1.8); lamp.position.set(0, 1.84, -6.98); lamp.castShadow = true;
  lamp.shadow.mapSize.setScalar(disc ? 512 : 1024); lamp.shadow.bias = -.004; lamp.shadow.normalBias = .02; lamp.shadow.radius = clay ? 5 : 1; scene.add(lamp);
  const hall = new THREE.PointLight(S.hall[0], S.hall[1], 6, 1.7); hall.position.set(-.35, 2.3, -.7); scene.add(hall);
  scene.add(new THREE.HemisphereLight(...S.hemi));
  // ---- camera, hand and key
  const cam = new THREE.PerspectiveCamera(72, 9 / 16, .04, 30); cam.rotation.order = 'YXZ'; scene.add(cam);
  const fill = new THREE.PointLight(0xffffff, S.fill, 1.6, 1.6); fill.position.set(-.35, .3, .1); cam.add(fill);
  const rig = new THREE.Group(); cam.add(rig); const hand = new THREE.Group(); rig.add(hand);
  const fat = clay ? 1.18 : ink ? .9 : 1.05, F = (a, b, r1, r2) => limb(a, b, r1 * fat, r2 * fat, 'skin', hand);
  // right hand seen from the thumb side: fingers curl left, thumb presses the key on top
  limb([.13, -.17, .2], [.045, -.055, .03], .062, .05, 'sleeve', hand); limb([.05, -.062, .04], [.036, -.043, .012], .055, .055, 'coatA', hand);
  F([.04, -.05, .02], [.022, -.012, -.02], .031, .034); F([.03, .0, -.025], [.018, -.045, -.022], .031, .027);
  [[.012, .012, -.055, .0125], [.014, -.012, -.056, .013], [.015, -.036, -.05, .0125], [.016, -.057, -.04, .011]].forEach(([x, y, z, r], i) => {
    const l = 1 - i * .07; F([x + .022, y, z + .012], [x - .03 * l, y + .004, z - .012], r * 1.08, r); F([x - .03 * l, y + .004, z - .012], [x - .046 * l, y + .001, z + .018], r, r * .92); F([x - .046 * l, y + .001, z + .018], [x - .02 * l, y - .001, z + .03], r * .92, r * .85);
  });
  F([.022, .008, .012], [-.004, .038, -.012], .0165, .0145); F([-.004, .038, -.012], [-.03, .043, -.034], .0145, .0115);
  if (!disc) ball(.0085 * fat, ink ? 'rad' : 'trim', -.03, .0525, -.031, hand, 1, .35, 1.2);
  const key = new THREE.Group(); key.position.set(-.034, .034, -.045); key.rotation.set(-.35, .25, .42); key.scale.setScalar(clay ? 1.3 : 1.15); rig.add(key);
  const bow = add(new THREE.TorusGeometry(.017, .006, disc ? 4 : 10, disc ? 7 : 24), 'key', key, 0, .012, 0); bow.scale.y = 1.1;
  limb([0, .03, 0], [0, .098, 0], .0052, .0045, 'key', key); for (const [y, w] of [[.092, .02], [.078, .014], [.066, .018]]) box(w, .008, .006, 'key', w / 2, y, 0, key, .002);

  const bobbers = clay ? scene.children.filter(o => o.isMesh && o.geometry.type !== 'PlaneGeometry').slice(40) : [];
  const base = bobbers.map(o => o.rotation.z);
  return { id, S, scene, cam, pose(t) {
    t = Math.floor(t * S.fps + 1e-4) / S.fps; const f = Math.round(t * S.fps); boil.value = f % 4;
    bobbers.forEach((o, i) => { o.rotation.z = base[i] + Math.sin(i * 12.9 + f * 78.2) * .0018; });
    const c = track(CAM, t), st = Math.sin(c[2] * Math.PI / .72), idle = Math.sin(t * 1.5) * .006;
    cam.position.set(c[0] + st * .014, c[1] + Math.abs(st) * .03 + idle, c[2]); cam.rotation.set(c[4] + idle * .6, c[3], st * .008);
    const h = track(HAND, t); rig.position.set(.03 + h[0] - st * .006, -.135 + h[1] - Math.abs(st) * .008 + idle * .5, -.3 + h[2]); rig.rotation.x = h[3];
    const gone = t >= 21; hand.visible = !gone; key.position.y = .034 + (gone ? Math.sin(t * 5) * .002 : 0); key.position.x = gone ? -.02 : -.034; key.rotation.y = gone ? .25 + (t - 21) * .5 : .25;
    if (t > 22.25) { const d = t - 22.25; key.position.y -= 4.9 * d * d; key.rotation.x = -.35 - d * 5; } else key.rotation.x = -.35;
    door.rotation.y = .62 + 1.1 * ease((t - 12.05) / 1.3);
    head.rotation.x = .8 - .83 * ease((t - 16.3) / 1.2); eyes.visible = t > 16.65; head.rotation.z = .08 * (1 - ease((t - 16.3) / 1.2));
    let k = 1; if (t > 10.3 && t < 10.75) k = f % 2 ? .25 : 1; if (t > 20.5 && t < 21) k = f % 3 ? .1 : .8;
    lamp.intensity = S.lamp[1] * k; shade.material.color.set(S.lamp[0]).multiplyScalar(k * (ink ? 1.6 : 1.4));
    this.dark = t < .7 ? ease(t / .7) : t > 20.85 && t < 21.05 ? 0 : t > 22.7 ? 0 : 1; this.t = t; this.frame = f;
  } };
}

const POST = {
  disc: `vec3 c = scene(uv); c = c / (c + .55) * 1.35; c = pow(c, vec3(.4545));
    ivec2 p = ivec2(uv * res) ; int b[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
    float d = float(b[(p.y & 3) * 4 + (p.x & 3)]) / 16. - .47; c = floor(c * 22. + d + .5) / 22.; col = c * dark;`,
  ink: `vec3 c = scene(uv); float l = max(c.r, max(c.g, c.b)); l = pow(l / (l + .5), .7); float red = smoothstep(.45, .6, (c.r - c.g) / (c.r + .02));
    vec2 px = 1.5 * res.y / 1920. / res; vec2 wob = vec2(sin(uv.y * 90. + frame), cos(uv.x * 70. + frame * 2.)) * .0007; float e = 0.;
    vec3 n0 = nor(uv + wob); float d0 = dep(uv + wob);
    for (int i = 0; i < 4; i++) { vec2 o = (i == 0 ? vec2(1, 0) : i == 1 ? vec2(-1, 0) : i == 2 ? vec2(0, 1) : vec2(0, -1)) * px * 1.4; e = max(e, smoothstep(.25, .6, distance(n0, nor(uv + wob + o)))); e = max(e, smoothstep(.03, .07, abs(d0 - dep(uv + wob + o)) / d0 - .02)); }
    vec2 q = uv * vec2(1080., 1920.) + wob * 2500.; float rough = noise(q * .09) * .10 - .05 + noise(q * .5) * .06; float l0 = l; l += rough;
    float h1 = abs(fract((q.x + q.y) / 13.) - .5) * 2., h2 = abs(fract((q.x - q.y) / 13.) - .5) * 2.;
    float v = l > .60 ? 1. : l > .43 ? step(.32, h1) : l > .30 ? step(.55, h1) * step(.35, h2) : l > .2 ? step(.8, h1) : 0.;
    vec3 paper = vec3(.95, .93, .87), hot = vec3(.84, .05, .07), inkc = vec3(.035, .03, .04);
    vec3 lit = mix(paper, l0 > .86 ? paper : hot, red);
    col = mix(inkc, lit, v); col = mix(col, l < .24 ? mix(paper, hot, red) * .55 : inkc, e); col *= .95 + .05 * noise(q * .8); col = mix(inkc, col, dark);`,
  clay: `vec3 c = scene(uv); vec2 o = (uv - .5); vec3 g = vec3(0.); for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, r = .004 + .0022 * float(i); g += max(scene(uv + vec2(cos(a), sin(a) * .5625) * r) - .55, 0.); }
    c += g / 12. * .4; c *= 1.15; c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); c = pow(c, vec3(.4545));
    c *= 1. - dot(o, o) * .75; c += (noise(uv * res * .9 + frame * 17.) - .5) * .035; col = c * dark;`
};

class Film {
  constructor(canvas, w, h) {
    this.canvas = canvas; this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.sets = {}; this.capKey = '';
    this.cc = document.createElement('canvas'); this.cc.width = 1080; this.cc.height = 1920; this.ct = new THREE.CanvasTexture(this.cc); this.ct.generateMipmaps = false; this.ct.minFilter = THREE.LinearFilter;
    this.nm = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.size(w, h);
  }
  size(w, h) { this.w = w; this.h = h; this.r.setSize(w, h, false); for (const s of Object.values(this.sets)) { s.a.dispose(); s.b?.dispose(); s.a = null; } }
  get(id) {
    const s = this.sets[id] ||= { film: build(id) };
    if (!s.a) {
      const lo = id === 'disc', w = lo ? 216 : this.w, h = lo ? 384 : this.h, o = { type: THREE.HalfFloatType, samples: lo ? 0 : 4, minFilter: lo ? THREE.NearestFilter : THREE.LinearFilter, magFilter: lo ? THREE.NearestFilter : THREE.LinearFilter };
      s.a = new THREE.WebGLRenderTarget(w, h, o); s.res = new THREE.Vector2(w, h);
      if (id === 'ink') { s.b = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }); s.b.depthTexture = new THREE.DepthTexture(w, h); }
      s.m ||= new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { a: {}, b: {}, z: {}, cap: { value: this.ct }, res: {}, dark: { value: 1 }, frame: { value: 0 } },
        vertexShader: 'varying vec2 uv0; void main() { uv0 = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: `varying vec2 uv0; uniform sampler2D a, b, z, cap; uniform vec2 res; uniform float dark, frame;
          vec3 scene(vec2 p) { vec3 c = texture2D(a, p).rgb; return (c.r + c.g + c.b >= 0.) ? min(max(c, 0.), 12.) : vec3(0.); } vec3 nor(vec2 p) { return texture2D(b, p).rgb * 2. - 1.; }
          float dep(vec2 p) { float d = texture2D(z, p).r * 2. - 1.; return 2. * .04 * 30. / (30.04 - d * 29.96); }
          float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
          void main() { vec2 uv = uv0; vec3 col; ${POST[id]} vec4 k = texture2D(cap, uv0); col = mix(col, k.rgb / max(k.a, .001), k.a); gl_FragColor = vec4(clamp(col, 0., 1.), 1.); }` });
      Object.assign(s.m.uniforms.res, { value: s.res }); s.m.uniforms.a.value = s.a.texture; if (s.b) { s.m.uniforms.b.value = s.b.texture; s.m.uniforms.z.value = s.b.depthTexture; }
    }
    return s;
  }
  caption(S, id, t) {
    const c = CAPS.find(c => t >= c[0] && t < c[1]), k = id + (c ? c[2] : ''); if (k === this.capKey) return; this.capKey = k;
    const g = this.cc.getContext('2d'); g.clearRect(0, 0, 1080, 1920);
    if (c) { const end = c[2] === 'THE KEY', px = S.size * (end ? 1.9 : 1); g.font = S.font.replace('PX', px); g.textAlign = 'center'; g.lineJoin = 'round';
      c[2].split('\n').forEach((l, i) => { const y = (end ? 990 : 330) + i * px * 1.12; if (id === 'ink' && !end) { const w = g.measureText(l).width + 50; g.fillStyle = '#09080a'; g.fillRect(540 - w / 2, y - px * .82, w, px * 1.14); } g.lineWidth = 16; g.strokeStyle = 'rgba(8,6,8,1)'; g.strokeText(l, 540, y); g.fillStyle = S.cap; g.fillText(l, 540, y); }); }
    this.ct.needsUpdate = true;
  }
  draw(id, t, caps = true) {
    const s = this.get(id), f = s.film, u = s.m.uniforms; f.pose(t); this.caption(f.S, id, caps ? t : -1);
    this.r.setRenderTarget(s.a); this.r.render(f.scene, f.cam);
    if (s.b) { f.scene.overrideMaterial = this.nm; const bg = f.scene.background; f.scene.background = null; this.r.setRenderTarget(s.b); this.r.render(f.scene, f.cam); f.scene.overrideMaterial = null; f.scene.background = bg; }
    this.r.setRenderTarget(null); u.dark.value = f.dark; u.frame.value = f.frame; this.quad.material = s.m; this.r.render(this.qs, this.qc);
  }
}

// ---- sound, synthesised; works live or in an OfflineAudioContext
function score(ctx, from = 0) {
  const t0 = ctx.currentTime, out = ctx.createGain(); out.gain.value = .8; out.connect(ctx.destination);
  const at = t => t0 + t - from, len = ctx.sampleRate, nb = ctx.createBuffer(1, len, len), d = nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const hit = (t, f, dur, vol, type = 'lowpass', q = 1) => { if (t < from) return; const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, at(t)); g.gain.exponentialRampToValueAtTime(.0008, at(t + dur)); s.connect(b).connect(g).connect(out); s.start(at(t)); s.stop(at(t + dur)); };
  const tone = (t, f, dur, vol, type = 'sine', f2 = f) => { const a = Math.max(t, from), e = t + dur; if (e <= from) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, at(a)); o.frequency.linearRampToValueAtTime(f2, at(e)); g.gain.setValueAtTime(.0001, at(a)); g.gain.linearRampToValueAtTime(vol, at(a) + Math.min(.6, dur * .3)); g.gain.linearRampToValueAtTime(.0001, at(e)); o.connect(g).connect(out); o.start(at(a)); o.stop(at(e)); };
  const ping = (t, f, dur, vol) => { if (t < from) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(vol, at(t)); g.gain.exponentialRampToValueAtTime(.0005, at(t + dur)); o.connect(g).connect(out); o.start(at(t)); o.stop(at(t + dur)); };
  for (const f of [55, 55.4, 82.6]) tone(0, f, 22.7, .12); tone(9, 100, 13.6, .02, 'sawtooth'); tone(16.2, 220, 4.7, .035, 'sine', 233); tone(17.5, 311, 3.4, .03, 'sine', 329);
  hit(.25, 2600, .06, .5, 'bandpass', 4); hit(.42, 1500, .09, .6, 'bandpass', 3);
  let last = Math.floor(track(CAM, 0)[2] / .72 + .5); for (let t = 0; t < 21; t += .02) { const n = Math.floor(track(CAM, t)[2] / .72 + .5); if (n !== last) { last = n; hit(t, 170, .2, 1.1); hit(t + .015, 900, .05, .12); } }
  for (let i = 0; i < 6; i++) hit(12.1 + i * .17 + (i % 2) * .05, 620 + i * 60, .12, .22, 'bandpass', 18);
  for (let i = 0; i < 4; i++) { hit(10.3 + i * .13, 3200, .03, .25, 'highpass'); hit(20.5 + i * .12, 3200, .03, .3, 'highpass'); }
  for (const [t, v] of [[22.72, .22], [22.9, .12], [23.02, .06]]) for (const f of [2350, 3710, 5240]) ping(t, f, .7, v * .5);
}
