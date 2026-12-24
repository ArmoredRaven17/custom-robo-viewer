// Added parts: four new illegal parts that are not in the original game (Raven, 2026-12-23), as the GameCube port has them. Each is one of
// the game's own parts with other numbers and other paint, so everything is worked out from that part's data as it loads; nothing of
// the game is in this file. Numbers: copies of the port's added.c. Paint: a copy of robocol.c's added_look ("Frost").
import * as THREE from 'three';

export const ADDED = {
  gun: { 52: { base: 4, name: 'Balor Gun', stats: [4, 5, 1, 2, 4],
    desc: 'Custom Part.  Fires one very fast round straight ahead.  Hits harder than the Sniper Gun and recovers sooner.  Aerial and ground shots are the same.  Range: medium-long.' } },
  bomb: { 41: { base: 5, blast: 13, original: 400, name: 'Banshee Bomb', stats: [1, 5, 2, 3, 2],
    desc: 'Custom Part.  Flies very fast straight ahead.  Launches one bomb at a time.  Bursts into ice, like a smaller Freeze Bomb.  Low damage, but immobilizes target for a long time.' } },
  pod: { 44: { base: 12, name: 'Beira Pod', stats: [1, 2, 4, 5, 4],
    desc: 'Custom Part.  A Ground Freeze Pod with upgraded homing and a larger blast radius.  Can deploy three pods at one time.  Briefly immobilizes target.' } },
  legs: { 16: { base: 2, speed: 3, name: 'Macha Legs',
    desc: 'Custom Part.  Increases running speed.  Enables sharp turning on the ground and in the air.  Jumps are short, with little time between them.' } },
};
export const addedBase = (slot, id) => ADDED[slot]?.[id]?.base ?? id;
const each = f => { for (const slot in ADDED) for (const id in ADDED[slot]) f(slot, +id, ADDED[slot][id]); };
const copyOf = (list, id, base) => ({ ...structuredClone(list.find(x => x.id === base)), id });
const put = (list, x) => { const i = list.findIndex(y => y.id === x.id); if (i < 0) list.push(x); else list[i] = x; };

function gun(g) {
  g.ground_hold_frames = 20;
  const set = (b, damage) => {
    b.recovery_frames = 35;
    [[10, 0.55], [12, 0.46], [86, 0.34]].forEach(([duration, speed], i) => Object.assign(b.phases[i],
      { duration, speed, speed_per_s: speed * 60, distance: duration * speed, anim_rate: 30 / duration, damage: damage[i] }));
    b.lifetime = 108; b.range = b.phases.slice(0, 3).reduce((n, p) => n + p.distance, 0);
  };
  set(g.ground, [115, 92, 80]); set(g.air, [92, 80, 70]);
}
function bomb(b) {
  const set = (k, raw, damage, grow, shrink, peak, end, high) => {
    const v = b[k], X = v.explosion;
    v.speed_raw = raw; v.speed = v.after_arc_speed = v.explode_dir_speed = raw / 1000; v.flight_ticks_per_unit = 1000 / raw;
    X.damage = damage; X.hit_params[2] = 100;
    X.grow_ticks = grow; X.shrink_ticks = shrink; X.blast_life = X.total_ticks = grow + shrink;
    X.radius_peak = peak; X.radius_end = end; X.height_factor = high; X.model_scale_y_per_radius = 0.909 * 0.909 * high;
  };
  set('ground', 276, 30, 15, 35, 0.6, 0.85, 1.6); set('air', 225, 22, 12, 30, 0.55, 0.7, 1.9);
}
function pod(p) {
  p.max_alive = 3;
  p.turn_raw[1] = 20; p.turn_fraction_per_tick[1] = 0.02;
  Object.assign(p.lock, { view_angle_deg: 120, range_raw: 400, range: 4 });
  p.explosion.radius_peak = 1.2; p.explosion.radius_end = 1.38;
}
const FILES = {
  'index.json': d => each((slot, id, a) => {
    const p = copyOf(d.parts[slot], id, a.base);
    Object.assign(p, { name: a.name, tag: 'added', desc: a.desc });
    if (a.speed != null) p.move = { ...d.parts[slot].find(x => x.id === a.speed).move };
    put(d.parts[slot], p);
  }),
  'stats.json': d => each((slot, id, a) => put(d.parts[slot], { ...copyOf(d.parts[slot], id, a.base), name: a.name, stats: a.stats || [0, 0, 0, 0, 0], menu_pos: null })),
  'gun_attacks.json': d => attack(d.guns, 'gun', gun),
  'bomb_attacks.json': d => attack(d.bombs, 'bomb', bomb),
  'pod_attacks.json': d => attack(d.pods, 'pod', pod),
  // Banshee Bomb: Straight Bomb S in flight, the Freeze Bomb's explosion (drawn at the blast's size). Legs have their base's
  'effects.json': d => each((slot, id, a) => {
    const set = d[slot === 'legs' ? 'leg' : slot], e = { ...set[a.base] };
    if (a.blast != null) { e.blast = set[a.blast].blast; e.blast_glb = set[a.blast].glb; }
    set[id] = e;
  }),
  // the legs' columns of every body: Ground Legs, with Formula Legs' running speed
  'movement.json': d => { for (const rows of Object.values(d.fields.values)) each((slot, id, a) => {
    if (slot === 'legs') { rows[id] = [...rows[a.base]]; const k = d.fields.order.indexOf('ground_max_speed'); rows[id][k] = rows[a.speed][k]; }
  }); },
};
function attack(list, slot, change) { each((s, id, a) => { if (s === slot) { const x = copyOf(list, id, a.base); x.name = a.name; change(x); put(list, x); } }); }

/** A data file as fetched, with the added parts in it. */
export function withAdded(file, d) { if (d) FILES[file](d); return d; }

// ---- paint ----------------------------------------------------------------------------------------------------------------
// A row: a hue range of the base's texture (degrees, through 0 if from > to), how strong its colour is there, and the colour it
// becomes. Greys, shading and shine stay. MAIN gives way to a picked part colour; LIGHT on the legs counts only in the stripe's boxes.
const MAIN = 0, TRIM = 1, LIGHT = 2, WHITE = [196, 206, 218], GEM = [0, 127, 255];
const LOOK = {
  gun: { 52: [[325, 22, 0.537, WHITE, MAIN], [28, 75, 0.937, GEM, LIGHT]] },
  bomb: { 41: [[180, 250, 0.475, WHITE, MAIN], [100, 178, 0.424, GEM, TRIM], [40, 98, 0.76, GEM, LIGHT]] },
  pod: { 44: [[180, 250, 0.475, WHITE, MAIN], [15, 70, 0.839, GEM, TRIM]] },
  legs: { 16: [[22, 75, 0.6, WHITE, MAIN], [330, 20, 0.42, GEM, TRIM], [8, 40, 0.714, GEM, LIGHT]] },
};
const STRIPE = [[74, 0, 118, 30], [24, 44, 40, 60], [94, 108, 116, 128]];   // of 128
// The triangles at the ends of the Beira Pod's four arms, black whatever colour is picked (Raven). Of 256: their own pieces of the
// texture, but for the dark grey panel with the blue strip on the sides and the vents on the back, which stay as they are.
const TIP = { pod44: (x, y) => {
  if (x >= 224) return y < 128 && !(x >= 234 && x < 251 && y >= 39 && y < 104);
  if (y >= 64 || x >= (y < 32 ? 192 : 176)) return false;
  const edge = x < 30 || x >= 153 ? 0 : x < 50 ? 16 + (x - 30) * 0.55 : x < 136 ? 27 + (x - 50) * 0.0523 : 31.5 - (x - 136) * 0.912;
  return y >= edge;
} };
const BLACK = [58, 62, 74];                                   // times the texel's own brightness
const looks = new Map();

/** The base's texture in the added part's paint: { plain, picked, keep }: as it is; for a picked part colour (only the trim painted),
 *  and the map of that trim, which the picked colour leaves alone; original: the part colour (its hue) that Original stands for, if
 *  any (the Banshee Bomb's is White: Raven). Null for the game's own parts. */
export function lookOf(slot, id, map) {
  const rows = LOOK[slot]?.[id];
  if (!rows || !map) return null;
  const key = slot + id + map.source.uuid;
  if (!looks.has(key)) looks.set(key, { original: ADDED[slot][id].original, ...paint(rows, slot === 'legs', map, TIP[slot + id]) });
  return looks.get(key);
}
function paint(rows, legs, map, tip) {
  const w = map.image.width, h = map.image.height, soft = legs ? 14 : 6;
  const canvas = () => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const c0 = canvas().getContext('2d', { willReadFrequently: true });
  c0.drawImage(map.image, 0, 0);
  const src = c0.getImageData(0, 0, w, h), plain = new ImageData(src.data.slice(), w, h), picked = new ImageData(src.data.slice(), w, h);
  const keep = new ImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = 4 * (y * w + x), o = src.data.subarray(i, i + 3), mx = Math.max(...o), mn = Math.min(...o), d = mx - mn;
    keep.data[i + 3] = 255;
    if (tip && tip(Math.floor(x * 256 / w), Math.floor(y * 256 / h))) {
      for (let j = 0; j < 3; j++) { plain.data[i + j] = picked.data[i + j] = Math.round(mx * BLACK[j] / 255); keep.data[i + j] = 255; }
      continue;
    }
    if (!d) continue;
    const hue = 60 * (mx === o[0] ? ((o[1] - o[2]) / d + 6) % 6 : mx === o[1] ? (o[2] - o[0]) / d + 2 : (o[0] - o[1]) / d + 4);
    const bx = Math.floor(x * 128 / w), by = Math.floor(y * 128 / h);
    const boxed = legs && STRIPE.some(b => bx >= b[0] && by >= b[1] && bx < b[2] && by < b[3]);
    const wt = rows.map(([lo, hi, , , kind]) => {
      if (legs && (kind === LIGHT ? !boxed : boxed && Math.abs(hue - 24) < 17)) return 0;
      const half = ((hi - lo + 360) % 360) / 2, away = Math.abs((hue - lo - half + 900) % 360 - 180) - half;
      return Math.min(Math.max(1 - away / soft, 0), 1);
    });
    const sum = Math.max(wt.reduce((a, b) => a + b, 0), 1);
    const a = [...o], b = [...o];
    let trim = 0;
    rows.forEach(([, , ref, to, kind], k) => {
      if (!wt[k]) return;
      const c = d / 255 / ref, grey = Math.max(mn * (1 - (kind === MAIN ? 0.35 : 1) * c), 0), f = Math.min(c, 1.35);
      for (let j = 0; j < 3; j++) {
        const step = wt[k] / sum * (grey + to[j] * f - o[j]);
        a[j] += step; if (kind !== MAIN) b[j] += step;
      }
      if (kind !== MAIN) trim += wt[k] / sum;
    });
    for (let j = 0; j < 3; j++) { plain.data[i + j] = Math.round(a[j]); picked.data[i + j] = Math.round(b[j]); keep.data[i + j] = Math.round(trim * 255); }
  }
  const make = (px, like) => {
    const c = canvas(); c.getContext('2d').putImageData(px, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.name = map.name; t.flipY = map.flipY; t.channel = map.channel; t.wrapS = map.wrapS; t.wrapT = map.wrapT;
    t.magFilter = map.magFilter; t.minFilter = map.minFilter; t.generateMipmaps = map.generateMipmaps; t.anisotropy = map.anisotropy;
    t.colorSpace = like ? map.colorSpace : THREE.NoColorSpace;
    return t;
  };
  return { plain: make(plain, true), picked: make(picked, true), keep: make(keep, false) };
}
