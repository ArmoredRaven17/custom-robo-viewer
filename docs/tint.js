// Colour lab: preview extra robo colours made by changing the hue of the robo's own textures, before anything is
// changed in the game. The tint is worked out per texel in the shader (HSL of the texture's colour), on top of
// whichever of the game's five colours is picked, so every slider redraws at once with nothing reloaded.
// Texels with little colour (greys, whites) and very dark ones are left alone, as on the V2 side.
import * as THREE from 'three';

export const PRESETS = [   // the Accents, in chromatic order (round the hue wheel from red)
  { name: 'Red', hue: 356 }, { name: 'Orange', hue: 28 }, { name: 'Yellow', hue: 50 }, { name: 'Lime', hue: 90 },
  { name: 'Green', hue: 115 }, { name: 'Teal', hue: 165 }, { name: 'Cyan', hue: 185 }, { name: 'Blue', hue: 220 },
  { name: 'Purple', hue: 280 }, { name: 'Pink', hue: 330 }];

// The one game colour each robo's extra colours start from, so the colour menu stays one row of colours. Robo id ->
// game colour (0 Original, 1 Red, 2 Blue, 3 Green, 4 Yellow), filled in robo by robo as Raven picks them. A robo not
// listed yet starts from whichever game colour is picked, for comparing.
export const BASES = {
  0: 0,    // Ray 01: Original
  1: 1,    // Splendor: Red
  2: 2,    // Glory: Blue
  3: 2,    // Milky Way: Blue
  4: 0,    // Earth: Original
  5: 0,    // Sol: Original
  6: 1,    // Metal Ape: Red
  7: 0,    // Metal Bear: Original
  8: 4,    // Metal Ox: Yellow
  9: 4,    // Swift: Yellow
  10: 0,    // Shrike: Original
  11: 2,    // Peregrine: Blue
  12: 0,    // Javelin: Original
  13: 4,    // Glaive: Yellow
  14: 2,    // Halberd: Blue
  15: 3,    // Criminal: Green
  16: 4,    // Buggy: Yellow
  17: 3,    // Juggler: Green
  18: 4,    // Defender: Yellow
  19: 1,    // Seeker: Red
  20: 1,    // Breaker: Red
  21: 4,    // Seal Head: Yellow
  22: 2,    // Dour Head: Blue
  23: 2,    // Tank Head: Blue
  24: 0,    // Ray Legend: Original
  25: 0,    // Oil Can: Original
  26: 2,    // Ray Warrior: Blue
  27: 0,    // Rakansen: Original
  28: 1,    // Ruhiel: Red
  29: 0,    // Athena: Original
  30: 0,    // Rahu I: Original
  31: 0,    // Rahu II: Original
  32: 0,    // Rahu III: Original
  33: 0,    // Chickenheart: Original
};

export const DEFAULTS ={ on: false, mode: 'set', hue: 28, sat: 1, light: 1, grey: 0.25, dark: 0.025, strength: 1, parts: false };
export const tint = { ...DEFAULTS };

// Part Coloring (the GC port, robocol.c): each part takes one colour from the port's list, set as the hue of all its
// coloured texels (greys, saturation < 0.25, and darks kept). The list: 0-4 the game's colours as hues (0 Original =
// the part as the game has it), then 5 on the Accents the game's five do not have (PART_EXTRA: no colour twice,
// Raven 2026-12-21). One colour per slot.
export const PART_GAME = [{ name: 'Original', hue: -1 }, { name: 'Red', hue: 356 }, { name: 'Blue', hue: 220 },
  { name: 'Green', hue: 115 }, { name: 'Yellow', hue: 50 }];
export const PART_EXTRA = PRESETS.filter(p => !PART_GAME.some(g => g.hue === p.hue));
export const PART_LIST = [...PART_GAME, ...PART_EXTRA];   // the port's part colour list, in its order
export const partColour = { gun: 0, bomb: 0, pod: 0, legs: 0 };
export function partHue(k) { return (PART_LIST[k] || PART_GAME[0]).hue; }
// Dusky colours that take the part colour in full (Raven, 2026-12-21): by slot and part id, a hue range (degrees) in the
// part's texture, or a list of up to two; texels in them with saturation > 0.08, not near black, take the colour as the robo's colour layer
// does, not faded out near grey (which left tinges of their own colour). Copies in the extract's part_sheet.py and
// the port's robo_tex.py (PART_TAKE).
export const PART_TAKE = {
  gun: { 2: [70, 150],                          // Gatling Gun: the dusky green panels
         4: [330, 30],                          // Sniper Gun: the brown-red stock and light red highlights (330 round to 30)
         18: [235, 305],                        // Needle Gun: the dusky purple body and its paler highlights
         29: [175, 235],                        // Meteor Storm Gun: the dull blue shading and streaks
         35: [[90, 150], [225, 255]],           // Right Pulse Gun: the dusky green lights and clamp, and the blue body's dull streaks
         39: [[320, 30], [130, 190]],           // Left 5-Way Gun: the red-brown body, the pink panels (330 round to 30) and the green lights
         40: [[200, 260], [130, 190]],          // Right 5-Way Gun: the slate blue body and pale blue panels, and the green lights
         46: [215, 265],                        // Raptor Gun: the dull blue body (its yellow lights take the colour anyway; the white, near grey, is left alone)
         47: [300, 25],                         // Waxing Arc Gun: the red and magenta body, its pale pink trim and the orange L (300 round to 25)
         48: [[200, 300], [350, 25]],           // Waning Arc Gun: the purple and pale blue body and trim, and the orange R (350 round to 25)
  },
  bomb: { 0: [[340, 65], [165, 185]],           // Standard Bomb: the red body and yellow panel (340 round to 65), and the cyan light
          1: [85, 175],                         // Standard Bomb F: the green body and its pale green highlights
          2: [180, 250],                        // Standard Bomb S: the dull blue body and the pale blue panel
          9: [45, 175],                         // Right Wave Bomb: the green body's dusky shading, the yellow vent and the mint lights
          10: [45, 175],                        // Left Wave Bomb: as the Right
          32: [[165, 195], [290, 310]],         // Standard Bomb K: the cyan body, and the magenta light
          35: [140, 190],                       // Standard Bomb X: the pale mint body
          38: [[240, 290], [45, 175]],  // Waxing Arc Bomb: the dusky purple panels, and the yellow vent and mint lights
          39: [[250, 330], [45, 175]] },  // Waning Arc Bomb: the dusky pink panels, and the yellow vent and mint lights
  pod: { 6: [60, 118],                          // Cockroach Pod H: the green body's dusky edges and highlights
         7: [[10, 45], [145, 172]],             // Dolphin Pod: the tan and orange panels, and the teal lights (the near-grey body is left alone)
         8: [[145, 225], [10, 45]],             // Dolphin Pod G: the dusky teal body and lights, and the orange panels
         13: [[235, 320], [10, 205]],           // Feint Pod F: the dusky purple body, and the yellow trim, blue panels and the edges between them (the bluish metal, 210 up, is left alone)
         15: [[175, 290], [25, 60]],            // Float Pod F: the dusky purple body, its pale rims and the cyan lights' edges, and the yellow panels
         22: [[40, 110], [335, 15]],            // Beast Pod F: the dull edges of the green and yellow, and of the red, turned in full with the rest (PART_SHIFT)
         23: [[245, 300], [40, 75]],            // Trio Pod H: the dusky purple body, and the yellow panels
         25: [[145, 220], [25, 45]],            // Reflection Pod: the blue body and mint trim, and the orange panels
         40: [145, 5] },                        // Orca Pod: the pink body, dark red panels, teal lights and the edges between them (145 round to 5)
  legs: { 1: [[200, 330], [25, 60]],            // High Jump Legs: the dusky purple body and the lavender cast of its white plates, and the yellow lights and tip
          14: [[200, 10], [145, 185]] },        // Eclipse Legs: the pink body, dull indigo panels and red trim (200 round to 10), and the teal panels
};
// Second colours hue-shifted with the part colour instead of set to it (Raven, 2026-12-21): by slot and part id, the
// part's main hue and up to two hue ranges (from > to: round through 0); texels in them (saturation > 0.2) turn by
// (part colour - main), keeping their difference from the body. An optional third value: lightness times this
// (colours only) when the part colour is within NEAR degrees of the main hue, so it still reads as a change. Copies in
// the extract's part_sheet.py and the port's robo_tex.py (PART_SHIFT).
export const PART_SHIFT = {
  gun: { 8: [49, [[330, 20], [100, 180]], 0.7],    // Dragon Gun: the red flames and the green orb / teal eye (main
                                                     // yellow); Yellow darker (Raven)
         15: [49, [], 0.7],                          // Eagle Gun: Yellow darker (Raven); no hues turned
         31: [357, [[235, 310]], 0.7],               // Gravity Gun: the purple barrel (and the dark purple panel, which
                                                     // shares its hues), turned from the red body; Red darker (Raven)
         45: [60, [[35, 105], [110, 175]], 0.7],     // Wyrm Gun: the yellow and the green light and gem, turned from the
                                                     // yellow (the silver is left alone: data/keep/parts/gun_45.png); Yellow darker (Raven)
  },
  bomb: { 17: [31, [], 0.7] },                       // Gemini Bomb P: Orange darker (Raven), as it is the bomb's own orange
  pod: { 22: [0, [[0, 360]], 0.7] },                // Beast Pod F: the whole model turned together from its red boxes (Raven), so its lime heads, yellow lights and rainbow flame keep their differences; Red darker, as it is the boxes' own
};
// Pieces of parts left alone (Raven, 2026-12-21: Eagle Gun's yellow lights): soft masks the size of the part's texture
// (white = left alone), made by the extract's tools/part_keep.py, one source for the sheets, this viewer and the port.
// data/keep/parts/index.json lists them.
let partKeepList = null;
const partKeepWant = {}, partKeepCache = new Map();
fetch('data/keep/parts/index.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).catch(() => [])
  .then(l => { partKeepList = new Set(l.map(([s, i]) => s + '_' + i)); for (const s in partKeepWant) loadPartKeep(s, partKeepWant[s]); });
function loadPartKeep(slot, id) {
  partKeepWant[slot] = id;
  if (!partKeepList) return;
  const u = partU(slot), key = slot + '_' + id;
  if (!partKeepList.has(key)) { u.uTintPKeepOn.value = 0; return; }
  if (!partKeepCache.has(key)) {
    const t = keepLoader.load('data/keep/parts/' + slot + '_' + String(id).padStart(2, '0') + '.png?v=' + Date.now());
    t.flipY = false; t.colorSpace = THREE.NoColorSpace;
    t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false;
    partKeepCache.set(key, t);
  }
  u.uTintPKeepTex.value = partKeepCache.get(key);
  u.uTintPKeepOn.value = 1;
}
const PART_U = {};
const partU = slot => PART_U[slot] || (PART_U[slot] = { uTintOn: { value: 0 }, uTintHue: { value: 0 },
  uTintTake: { value: new THREE.Vector3(0, 0, 0) }, uTintTake2: { value: new THREE.Vector2(2, 2) }, uTintPMain: { value: new THREE.Vector3(0, 0, 1) },
  uTintPRange: { value: new THREE.Vector4(2, 2, 2, 2) }, uTintPKeepTex: { value: BLANK }, uTintPKeepOn: { value: 0 } });
const NO_TAKE = { value: new THREE.Vector3(0, 0, 0) }, NO_TAKE2 = { value: new THREE.Vector2(2, 2) }, NO_PMAIN = { value: new THREE.Vector3(0, 0, 1) },
  NO_PRANGE = { value: new THREE.Vector4(2, 2, 2, 2) }, NO_PKEEP = { value: 0 };
// Called when a part is put in a slot (id < 0: none).
export function setPartId(slot, id) {
  const t0 = (PART_TAKE[slot] || {})[id], sh = (PART_SHIFT[slot] || {})[id], u = partU(slot);
  const ts = !t0 ? [] : Array.isArray(t0[0]) ? t0 : [t0], t = ts[0], t2 = ts[1] || [720, 720];   // one range or two
  u.uTintTake.value.set(t ? 1 : 0, t ? t[0] / 360 : 0, t ? t[1] / 360 : 0);
  u.uTintTake2.value.set(t2[0] / 360, t2[1] / 360);
  u.uTintPMain.value.set(sh ? 1 : 0, sh ? sh[0] / 360 : 0, sh && sh.length > 2 ? sh[2] : 1);
  const rg = sh ? sh[1] : [], a = rg[0] || [720, 720], b = rg[1] || [720, 720];
  u.uTintPRange.value.set(a[0] / 360, a[1] / 360, b[0] / 360, b[1] / 360);
  loadPartKeep(slot, id);
}
const PART_FIXED = { uTintMode: { value: 0 }, uTintSat: { value: 1 }, uTintLight: { value: 1 }, uTintGrey: { value: 0.25 },
  uTintDark: { value: 0.025 }, uTintStr: { value: 1 } };
export function syncParts(on) {
  for (const s in partColour) {
    const h = on ? partHue(partColour[s]) : -1, u = partU(s);
    u.uTintOn.value = h >= 0 ? 1 : 0;
    u.uTintHue.value = Math.max(h, 0) / 360;
  }
}
export function partsToHash() {
  const v = Object.values(partColour);
  return v.some(k => k) ? v.join(',') : '';
}
export function partsFromHash(str) {
  const v = (str || '').split(',').map(Number);
  Object.keys(partColour).forEach((s, i) => {
    const k = v[i];
    partColour[s] = Number.isInteger(k) && k >= 0 && k < PART_LIST.length ? k : 0;
  });
}
// The body's change layer: 1 where the game's five colours of this robo differ, 0 where all five are the same (faces,
// metal, greys). Only texels that change are tinted. Parts have one colour in the game, so they get no layer.
const BLANK = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
BLANK.needsUpdate = true;
const MASK = { value: BLANK }, MASK_ON = { value: 0 }, NO_MASK = { value: 0 };
const SHIFT = { value: new THREE.Vector4(0, 0, 0, 0) }, NO_SHIFT = { value: new THREE.Vector4(0, 0, 0, 0) };
// SHIFTS' optional 4th value: lightness times this when the accent is within NEAR degrees of the main hue
const SHIFT_DARK = { value: 1 }, NEAR = 15;
// SHIFTS' optional 5th value: those texels are not turned but take the accent lighter, l -> l + (1 - l) * this
const SHIFT_LIFT = { value: 0 };
// Parts left alone on this robo and base: a mask (white = left alone) made from the model's zones by the extract's
// tools/keep_masks.py, one source for the sheets, this viewer and the GC port. data/keep/index.json lists them.
const KEEP_TEX = { value: BLANK }, KEEP_ON = { value: 0 }, NO_KEEP = { value: 0 };
const keepLoader = new THREE.TextureLoader(), keepCache = new Map();
let keepList = null, keepWant = '';
fetch('data/keep/index.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : [])).catch(() => [])
  .then(l => { keepList = new Set(l.map(([r, c]) => r + '_' + c)); if (keepWant) loadKeep(keepWant); });
function loadKeep(key) {
  keepWant = key;
  if (!keepList) return;                         // the list is still loading: done when it arrives
  if (!keepList.has(key)) { KEEP_ON.value = 0; return; }
  const [r, c] = key.split('_').map(Number);
  if (!keepCache.has(key)) {
    const t = keepLoader.load('data/keep/r' + String(r).padStart(2, '0') + '_c' + c + '.png?v=' + Date.now());
    t.flipY = false; t.colorSpace = THREE.NoColorSpace;
    t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false;
    keepCache.set(key, t);
  }
  KEEP_TEX.value = keepCache.get(key);
  KEEP_ON.value = 1;
}

// The body's second colour for this robo and base (SHIFTS), or none. Called when the robo or its game colour changes.
export function setShift(robo, colour) {
  const s = (SHIFTS[robo] || {})[colour];
  SHIFT.value.set(s ? 1 : 0, s ? s[0] / 360 : 0, s ? s[1] / 360 : 0, s ? s[2] / 360 : 0);
  SHIFT_DARK.value = s && s.length > 3 ? s[3] : 1;
  SHIFT_LIFT.value = s && s.length > 4 ? s[4] : 0;
  loadKeep(robo + '_' + colour);
}
const U = {
  uTintOn: { value: 0 }, uTintMode: { value: 0 }, uTintHue: { value: 0 }, uTintSat: { value: 1 },
  uTintLight: { value: 1 }, uTintGrey: { value: 0.25 }, uTintDark: { value: 0.025 }, uTintStr: { value: 1 },
};

export function syncUniforms() {
  U.uTintOn.value = tint.on ? 1 : 0;
  U.uTintMode.value = tint.mode === 'shift' ? 1 : 0;
  U.uTintHue.value = (((tint.hue % 360) + 360) % 360) / 360;
  U.uTintSat.value = tint.sat;
  U.uTintLight.value = tint.light;
  U.uTintGrey.value = tint.grey;
  U.uTintDark.value = tint.dark;
  U.uTintStr.value = tint.strength;
}

const PARS = `
uniform sampler2D uTintMask;
uniform float uTintMaskOn;
uniform vec4 uTintShift;   // x on, y..z hue range, w the base's main hue (0..1)
uniform float uTintShiftDark;   // lightness times this when the accent is near the main hue
uniform float uTintShiftLift;   // > 0: the shifted range is not turned but lifted, l -> l + (1 - l) * this
uniform sampler2D uTintKeepTex;   // parts left alone on this robo and base (white)
uniform float uTintKeepOn;
uniform vec3 uTintTake;   // parts: x on, y..z a hue range (0..1) taken in full (PART_TAKE)
uniform vec2 uTintTake2;  // and a second range (2, 2: none)
uniform vec3 uTintPMain;   // parts: x on, y the part's main hue, z lightness times this near it (PART_SHIFT)
uniform vec4 uTintPRange;  // parts: two hue ranges (xy, zw; from > to: round through 0) turned by colour - main
uniform sampler2D uTintPKeepTex;   // parts: pieces left alone (white), soft
uniform float uTintPKeepOn;
bool crInRange(float x, vec2 r) { return r.x <= r.y ? x >= r.x && x <= r.y : x >= r.x || x <= r.y; }
uniform float uTintOn, uTintMode, uTintHue, uTintSat, uTintLight, uTintGrey, uTintDark, uTintStr;
// Exact sRGB curves (the texture's own values, as the sheets and the port see them). A plain 2.2 power lifted tiny
// channels of near-black texels, so dark navy (2, 3, 40) read much greyer than (0, 0, 40) and the tint came out in
// blocky patches (Raven, 2026-12-20: Metal Ape's Blue, Green and Yellow bases).
vec3 crToSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
vec3 crToLinear(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c));
}
vec3 crHsl(vec3 c) {
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), l = (mx + mn) * 0.5, d = mx - mn;
  if (d < 1e-5) return vec3(0.0, 0.0, l);
  float s = l > 0.5 ? d / (2.0 - mx - mn) : d / (mx + mn), h;
  if (mx == c.r) h = (c.g - c.b) / d + (c.g < c.b ? 6.0 : 0.0);
  else if (mx == c.g) h = (c.b - c.r) / d + 2.0;
  else h = (c.r - c.g) / d + 4.0;
  return vec3(h / 6.0, s, l);
}
vec3 crRgb(vec3 hsl) {
  vec3 k = clamp(abs(mod(hsl.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return hsl.z + hsl.y * (k - 0.5) * (1.0 - abs(2.0 * hsl.z - 1.0));
}
`;

// sampledDiffuseColor is linear here (sRGB textures are decoded when sampled); the HSL work is done in sRGB.
export const GEM_LIFT = 0.45;   // gems: lightness l -> l + (1 - l) * GEM_LIFT (GEMS below)
const TINT = `
  #define GEM_LIFT ${GEM_LIFT.toFixed(3)}
  #define NEAR ${NEAR.toFixed(1)}
  if (uTintOn > 0.5) {
    vec3 cs = crToSrgb(sampledDiffuseColor.rgb);
    vec3 h = crHsl(cs);
    float w = smoothstep(uTintGrey - 0.1, uTintGrey + 0.1, h.y);
    float gem = 0.0, lay = 0.0, trim = 0.0, trimHue = 0.0;
    if (uTintMaskOn > 0.5) {          // layer map: kept (0, 0, 0), accent (255, 255, 0), gem (255, 255, 255),
      vec3 mk = texture2D(uTintMask, vMapUv).rgb;   // trim (0, hue / 360 * 255, 255): a fixed hue, not the accent
      trim = step(0.5, mk.b) * (1.0 - step(0.5, mk.r));
      trimHue = mk.g;
      gem = mk.b * mk.r;
      lay = max(mk.g * mk.r, trim);
      w = mix(w, 1.0, max(lay, gem)) * max(mk.r, trim);
    }
    if (uTintKeepOn > 0.5 && texture2D(uTintKeepTex, vMapUv).r > 0.5) w = 0.0;   // left alone on this base
    bool inTake = uTintTake.y <= uTintTake.z ? h.x >= uTintTake.y && h.x <= uTintTake.z : h.x >= uTintTake.y || h.x <= uTintTake.z;   // from > to: round through 0
    inTake = inTake || crInRange(h.x, uTintTake2);
    if (uTintTake.x > 0.5 && h.y > 0.08 && h.z > 0.03 && inTake) { w = 1.0; lay = 1.0; }
    // darks kept, except in the game's colour layer (lay): it keeps its lightness anyway, and a texel-by-texel limit
    // left patches where a base paints it near black (Metal Ape's red rings are navy on Blue)
    w *= mix(smoothstep(uTintDark - 0.015, uTintDark + 0.015, h.z), 1.0, step(0.5, lay)) * uTintStr;
    vec3 t = vec3(uTintMode > 0.5 ? fract(h.x + uTintHue) : uTintHue,
                  clamp(h.y * uTintSat, 0.0, 1.0), clamp(h.z * uTintLight, 0.0, 1.0));
    bool inShift = uTintShift.x > 0.5 && uTintMode < 0.5 && trim < 0.5 && h.y > 0.2 && h.x >= uTintShift.y && h.x <= uTintShift.z;
    if (inShift && uTintShiftLift <= 0.0) t.x = fract(h.x + uTintHue - uTintShift.w);   // the second colour: turned by accent - main
    if (uTintPMain.x > 0.5 && h.y > 0.2 && (crInRange(h.x, uTintPRange.xy) || crInRange(h.x, uTintPRange.zw)))
      t.x = fract(h.x + uTintHue - uTintPMain.y);             // a part's second colour: turned by part colour - main
    if (uTintPMain.x > 0.5 && abs(fract(uTintHue - uTintPMain.y + 0.5) - 0.5) <= NEAR / 360.0)
      t.z *= mix(1.0, uTintPMain.z, smoothstep(0.35, 0.45, h.y));   // the part colour is its own: darker (colours only)
    if (uTintShift.x > 0.5 && uTintMode < 0.5 && trim < 0.5 && abs(fract(uTintHue - uTintShift.w + 0.5) - 0.5) <= NEAR / 360.0)
      t.z *= mix(1.0, uTintShiftDark, smoothstep(0.35, 0.45, h.y));   // the accent is the base's own colour: darker
                                                                      // (colours only: silver as it is)
    if (trim > 0.5) t.x = trimHue;                           // trim lines: their fixed hue on every base
    if (inShift && uTintShiftLift > 0.0) t.z += (1.0 - t.z) * uTintShiftLift;   // or kept as the accent, lighter
    t.z = mix(t.z, t.z + (1.0 - t.z) * GEM_LIFT, gem);       // gems and lights: brighter
    if (uTintPKeepOn > 0.5) w *= 1.0 - texture2D(uTintPKeepTex, vMapUv).r;   // a part's pieces left alone
    cs = mix(cs, crRgb(t), w);
    sampledDiffuseColor.rgb = crToLinear(cs);
  }
`;

// Called on every robo-body material once it has been cloned for the scene, and on every part material (part = its
// slot: gun, bomb, pod or legs), each cloned too, so a part's colour never reaches the cache or the target dummy.
export function installTint(m, part = false) {
  if (!m.map) return;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uTintMask: MASK, uTintMaskOn: part ? NO_MASK : MASK_ON, uTintShift: part ? NO_SHIFT : SHIFT, uTintShiftDark: SHIFT_DARK, uTintShiftLift: SHIFT_LIFT,
      uTintKeepTex: KEEP_TEX, uTintKeepOn: part ? NO_KEEP : KEEP_ON, uTintTake: NO_TAKE, uTintTake2: NO_TAKE2, uTintPMain: NO_PMAIN, uTintPRange: NO_PRANGE,
      uTintPKeepTex: KEEP_TEX, uTintPKeepOn: NO_PKEEP },
      part ? { ...PART_FIXED, ...partU(part) } : {});
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + PARS)
      .replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment
        .replace('diffuseColor *= sampledDiffuseColor;', TINT + '\tdiffuseColor *= sampledDiffuseColor;'));
  };
  m.customProgramCacheKey = () => 'cr-robo-tint';
  m.needsUpdate = true;
}

// Human-like faces kept out of the extra colour: boxes (x0, y0, x1, y1) in 512 x 512 body-texture texels, by robo
// index; inside them, texels the same in all five game colours stay as they are. Animal faces take the colour.
// Texels that differ between the game's five colours (its colour layer) take it however dusky (Ray 01's dusky blues
// kept the base colour under the grey limit); the rest (colours the game never changes, e.g. Ray 01's blue waist)
// takes it unless grey. Darks are always kept.
// Gems and lights, brighter under the extra colour (Raven, 2026-12-20): a hue range (degrees) in the robo's Original
// colour, by robo index; lightness l -> l + (1 - l) * GEM_LIFT. Copies in the extract's accent_sheet.py and robo_tex.py.
export const GEMS = {
  0: [80, 175],                                 // Ray 01: green gems and strips
};

// Second colours hue-shifted with the extra colour instead of set to it (Raven, 2026-12-20): by robo index, then by
// base (game colour): a hue range (degrees) in that base's texture and the base's main hue. Those texels turn by
// (extra colour - main hue), keeping their contrast. Copies in the extract's accent_sheet.py and robo_tex.py.
export const SHIFTS = {
  3: { 0: [290, 355, 200] },                    // Milky Way, Original base: the pink parts (main colour blue)
  5: { 0: [325, 358, 50] },                     // Sol, Original base: the red lens (main colour gold)
  14: { 0: [361, 361, 211, 0.7], 2: [361, 361, 220, 0.7] },   // Halberd, Original and Blue: the Blue accent darker (361: no hues turned)
  15: { 0: [180, 260, 38] },                    // Criminal, Original base: the blue parts (main colour orange)
  17: { 0: [0, 360, 225, 0.7] },                // Juggler, Original base: every hue turned (main colour blue); Blue darker
  20: { 0: [235, 290, 95, 0.7],                 // Breaker, Original base: the purple parts (main colour green); Lime darker
        3: [45, 70, 85, 1, 0.35] },             // Breaker, Green base: the yellow-green parts lighter (not turned)
  22: { 0: [10, 60, 235] },                     // Dour Head, Original base: the orange parts (main colour navy)
  29: { 0: [200, 290, 308] },                   // Athena, Original base: the purple parts (main colour the body's pale pink-lilac)
  30: { 0: [0, 360, 348], 1: [0, 360, 344], 2: [0, 360, 216] },   // Rahu I, Original/Red/Blue: every hue turned from the body (the multicoloured cables)
  31: { 0: [0, 360, 349], 1: [0, 360, 347], 2: [0, 360, 221], 4: [0, 360, 43] },   // Rahu II, all but Green: the same
  32: { 0: [0, 360, 349], 1: [0, 360, 347], 2: [0, 360, 220], 4: [0, 360, 43] },   // Rahu III: the same as Rahu II
};

export const FACE_PAD = 4;   // face boxes grow by this many texels each way (Ray Warrior's chin edge was outside)
export const FACES = {
  0: [[0, 0, 62, 96]],                          // Ray 01
  1: [[0, 0, 32, 66]],                          // Splendor
  2: [[0, 0, 128, 128]],                        // Glory
  3: [[0, 0, 64, 64]],                          // Milky Way
  4: [[0, 0, 53, 64]],                          // Earth
  5: [[0, 0, 20, 64], [0, 64, 32, 128]],        // Sol: face, neck (dark skin)
  8: [[8, 0, 60, 40]],                          // Metal Ox: eye
  17: [[14, 63, 34, 90], [114, 326, 146, 374]], // Juggler: chin, lips
  19: [[113, 76, 176, 145]],                    // Seeker
  24: [[0, 0, 128, 160]],                       // Ray Legend
  26: [[0, 0, 78, 82]],                         // Ray Warrior
  29: [[0, 0, 64, 64]],                         // Athena
};

async function pixels(url) {
  const im = new Image();
  im.src = url;
  await im.decode();
  const c = document.createElement('canvas');
  c.width = im.width; c.height = im.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0);
  return g.getImageData(0, 0, c.width, c.height);
}

// urls: the same body texture in each of the game's five colours; robo: its index (for FACES). Sets the mask once all
// five are read (r 255 = takes the extra colour, g 255 = the game's colour layer); isCurrent() false (another robo picked meanwhile) drops it.
export async function buildMask(urls, isCurrent, robo) {
  MASK_ON.value = 0;
  // The robo's layer map, made by the extract's tools/keep_masks.py (data/layers/rRR.png; the sheets and the GC port
  // read the same): fixed colours decided per zone, not per texel (per texel left speckles, Metal Ape). Built here
  // from the five colours only when it is missing.
  const lm = await pixels('data/layers/r' + String(robo).padStart(2, '0') + '.png?v=' + Date.now()).catch(() => null);
  if (!isCurrent()) return;
  if (lm) {
    const t = new THREE.DataTexture(new Uint8Array(lm.data), lm.width, lm.height);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    if (MASK.value !== BLANK) MASK.value.dispose();
    MASK.value = t;
    MASK_ON.value = 1;
    return;
  }
  const ims = await Promise.all(urls.map(pixels));
  if (!isCurrent()) return;
  const { width: w, height: h } = ims[0];
  if (ims.some(im => im.width !== w || im.height !== h)) return;      // layouts differ: tint everything, as before
  const out = new Uint8Array(w * h * 4), a = ims[0].data, faces = FACES[robo] || [], gem = GEMS[robo];
  for (let i = 0; i < out.length; i += 4) {
    const x = (i / 4) % w * 512 / w, y = Math.floor(i / 4 / w) * 512 / h;
    out[i + 3] = 255;
    const inFace = faces.some(([x0, y0, x1, y1]) => x >= x0 - FACE_PAD && y >= y0 - FACE_PAD && x < x1 + FACE_PAD && y < y1 + FACE_PAD);
    let d = 0;
    for (const im of ims) {
      const b = im.data;
      d = Math.max(d, Math.abs(b[i] - a[i]) + Math.abs(b[i + 1] - a[i + 1]) + Math.abs(b[i + 2] - a[i + 2]));
    }
    out[i] = d > 25 || !inFace ? 255 : 0;
    out[i + 1] = d > 25 ? 255 : 0;
    out[i + 2] = 0;
    if (gem && out[i]) {              // gems: by hue in the Original colour (ims[0])
      const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const l = (mx + mn) / 2, dd = mx - mn;
      if (dd > 1e-5) {
        const s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
        const hu = 60 * (mx === r ? ((g - b) / dd + 6) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4);
        if (s > 0.2 && l > 0.08 && hu >= gem[0] && hu <= gem[1]) out[i + 2] = 255;
      }
    }
  }
  const t = new THREE.DataTexture(out, w, h);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  if (MASK.value !== BLANK) MASK.value.dispose();
  MASK.value = t;
  MASK_ON.value = 1;
}

// The settings as one line, for the port later (and the URL hash).
export function describe() {
  const f = v => +v.toFixed(3);
  return `${tint.mode === 'shift' ? 'shift hue by' : 'hue'} ${Math.round(tint.hue)}, saturation x${f(tint.sat)}, ` +
    `lightness x${f(tint.light)}, keep greys below ${f(tint.grey)}, keep darks below ${f(tint.dark)}, strength ${f(tint.strength)}` +
    (tint.parts ? ', parts too' : ', body only');
}
export function toHash() {
  return tint.on ? [tint.mode === 'shift' ? 's' : 'h', Math.round(tint.hue), tint.sat, tint.light, tint.grey, tint.dark,
    tint.strength, tint.parts ? 1 : 0].map(v => typeof v === 'number' ? +v.toFixed(3) : v).join(',') : '';
}
export function fromHash(s) {
  const p = (s || '').split(',');
  if (p.length < 7) return;
  const n = p.slice(1).map(Number);
  if (n.some(x => !Number.isFinite(x))) return;
  Object.assign(tint, { on: true, mode: p[0] === 's' ? 'shift' : 'set', hue: n[0], sat: n[1], light: n[2], grey: n[3],
    dark: n[4], strength: n[5], parts: n[6] === 1 });
}
