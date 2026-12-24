// Colour lab: preview extra robo colours made by changing the hue of the robo's own textures, before anything is
// changed in the game. The tint is worked out per texel in the shader (HSL of the texture's colour), on top of
// whichever of the game's five colours is picked, so every slider redraws at once with nothing reloaded.
// Texels with little colour (greys, whites) and very dark ones are left alone, as on the V2 side.
import * as THREE from 'three';

export const PRESETS = [   // the Accents, in chromatic order (round the hue wheel from red), White and Black last (Raven)
  // White, Black: not a hue (Raven, 2026-12-22; 401 and 402 were Tan and Brown, taken out again): a number over 360 in the hue's place, everywhere a colour is stored. tone: hue, saturation, k,
  // top. They follow every rule of the hues on each base: what a hue would colour gets the tone's saturation and lightness
  // (1 - (1 - l) ^ k) * top, by how much of a colour it is, so whites and greys stay; paint DARKER takes whole is taken whole;
  // second colours (SHIFTS, PART_SHIFT: more than 35 to 50 degrees off the main hue)
  // keep their own, since neither has a hue to turn by; gems take the accent at their own lightness, bright silver under Black.
  // Copies in the extract's accent_sheet.py (TONES) and the port's robocol.c.
  { name: 'Red', hue: 356 }, { name: 'Orange', hue: 28 },
  { name: 'Yellow', hue: 50 }, { name: 'Lime', hue: 90 },
  { name: 'Green', hue: 115 }, { name: 'Teal', hue: 165 }, { name: 'Cyan', hue: 185 }, { name: 'Blue', hue: 220 },
  { name: 'Purple', hue: 280 }, { name: 'Pink', hue: 330 },
  { name: 'White', hue: 400, tone: [0, 0, 3, 0.96], css: '#f2f2f2' }, { name: 'Black', hue: 403, tone: [0, 0, 1.6, 0.36], css: '#2e2e2e' }];
export const ACCENTS = PRESETS.filter(p => p.hue !== 403);   // a robo's: White runs from white to black by base (SHADES), so no Black
/** The colour of a preset's dot in the lists. */
export function swatch(hue) { return (PRESETS.find(p => p.hue === hue) || {}).css || `hsl(${hue},70%,48%)`; }
function setTone(v, hue) {
  const t = (PRESETS.find(p => p.hue === hue) || {}).tone;
  if (t) v.set(t[0] / 360, t[1], t[2], t[3]); else v.set(0, 0, 0, 0);
}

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
// load outs and links store the place in PART_LIST, so it keeps its order whatever order PRESETS shows: White, two empty places (Tan and Brown once) and Black at the end
export const PART_EXTRA = PRESETS.filter(p => !PART_GAME.some(g => g.hue === p.hue)).sort((a, b) => Math.max(a.hue, 360) - Math.max(b.hue, 360));
export const PART_LIST = [...PART_GAME, ...PART_EXTRA.slice(0, -1), null, null, PART_EXTRA.at(-1)];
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
         33: [320, 20],                         // Can Gun: the dusky red paint runs, and DANGER where it blends into the grey (320 round to 20)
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
          31: [320, 20],                        // Can Bomb: as the Can Gun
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
         35: [320, 20],                         // Can Pod: as the Can Gun
         40: [145, 5] },                        // Orca Pod: the pink body, dark red panels, teal lights and the edges between them (145 round to 5)
  legs: { 1: [[200, 330], [25, 60]],            // High Jump Legs: the dusky purple body and the lavender cast of its white plates, and the yellow lights and tip
          10: [320, 20],                        // Can Legs: as the Can Gun
          14: [[200, 10], [145, 185]] },        // Eclipse Legs: the pink body, dull indigo panels and red trim (200 round to 10), and the teal panels
};
// Second colours hue-shifted with the part colour instead of set to it (Raven, 2026-12-21): by slot and part id, the
// part's main hue and up to two hue ranges (from > to: round through 0); texels in them (saturation > 0.2) turn by
// (part colour - main), keeping their difference from the body. An optional third value: lightness times this
// (colours only) when the part colour is within NEAR degrees of the main hue, so it still reads as a change. Copies in
// the extract's part_sheet.py and the port's robo_tex.py (PART_SHIFT).
export const PART_SHIFT = {
  gun: {  // darker only (Raven, 2026-12-22: "parts too"): they hardly changed the part; the main hue is that part colour's own
         4: [356, [], 0.7, 1],                       // Sniper Gun: Red
         32: [356, [], 0.7],                         // Phoenix Gun: Red
         36: [50, [], 0.7],                          // Sword Storm Gun: Yellow
         42: [185, [], 0.7, 1],                      // Wave Laser Gun: Cyan
         8: [49, [[330, 20], [100, 180]], 0.7],    // Dragon Gun: the red flames and the green orb / teal eye (main
                                                     // yellow); Yellow darker (Raven)
         15: [49, [], 0.7],                          // Eagle Gun: Yellow darker (Raven); no hues turned
         31: [357, [[235, 310]], 0.7],               // Gravity Gun: the purple barrel (and the dark purple panel, which
                                                     // shares its hues), turned from the red body; Red darker (Raven)
         33: [0, [], 0.65, 1],                           // Can Gun: Red darker (Raven), as its lid and lettering are red.
                                                     // A fourth value: dull colours too (the shine on the lid)
         45: [60, [[35, 105], [110, 175]], 0.7],     // Wyrm Gun: the yellow and the green light and gem, turned from the
                                                     // yellow (the silver is left alone: data/keep/parts/gun_45.png); Yellow darker (Raven)
  },
  bomb: {  // darker only (Raven, 2026-12-22: "parts too"): they hardly changed the part; the main hue is that part colour's own
         9: [90, [], 0.7, 1],                        // Right Wave Bomb: Lime
         10: [90, [], 0.7, 1],                       // Left Wave Bomb: Lime
         19: [50, [], 0.7],                          // Submarine Bomb P: Yellow
         25: [220, [], 0.7],                         // Delta Bomb: Blue
         33: [165, [], 0.6, 1],                      // Submarine Bomb K: Teal
         34: [165, [], 0.7, 1],                      // Crescent Bomb K: Teal
         31: [0, [], 0.65, 1],                          // Can Bomb: as the Can Gun
          17: [31, [], 0.7] },                       // Gemini Bomb P: Orange darker (Raven), as it is the bomb's own orange
  legs: {  // darker only (Raven, 2026-12-22: "parts too"): they hardly changed the part; the main hue is that part colour's own
         4: [356, [], 0.7],                          // Stabilizer Legs: Red
         7: [356, [], 0.7],                          // Quick Jump Legs: Red
         11: [50, [], 0.7, 1],                       // Booster Legs: Yellow
         15: [356, [], 0.7],                         // Ultimate Legs: Red
         10: [0, [], 0.65, 1] },                        // Can Legs: as the Can Gun
  pod: {  // darker only (Raven, 2026-12-22: "parts too"): they hardly changed the part; the main hue is that part colour's own
         7: [28, [], 0.7, 1],                        // Dolphin Pod: Orange
         10: [28, [], 0.6, 1],                       // Spider Pod G: Orange
         21: [165, [], 0.7],                         // Satellite Pod H: Teal
         32: [50, [], 0.7],                          // Throwing Pod P: Yellow
         37: [50, [], 0.7],                          // Caboose Pod X: Yellow
         39: [220, [], 0.6, 1],                      // Wolf Spider Pod: Blue
         35: [0, [], 0.65, 1],                           // Can Pod: as the Can Gun
         22: [0, [[0, 360]], 0.7] },                // Beast Pod F: the whole model turned together from its red boxes (Raven), so its lime heads, yellow lights and rainbow flame keep their differences; Red darker, as it is the boxes' own
};
// Painted lettering kept readable (Raven, 2026-12-21): by slot and part id, a box (x0, y0, x1, y1) in 512 x 512 texels
// where no texel comes out brighter than it was, as INK on a robo. Copies in the extract's part_sheet.py and the port's
// robo_tex.py (PART_INK).
export const PART_INK = {                         // the Can parts: DANGER and the paint runs
  gun: { 33: [0, 256, 512, 512] }, bomb: { 31: [0, 0, 512, 172] }, pod: { 35: [0, 0, 512, 262] }, legs: { 10: [0, 0, 512, 262] },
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
  uTintPRange: { value: new THREE.Vector4(2, 2, 2, 2) }, uTintPKeepTex: { value: BLANK }, uTintPKeepOn: { value: 0 },
  uTintPaint: { value: BLANK }, uTintPaintOn: { value: 0 }, uTintPart: { value: 1 }, uTintSign: { value: 1 }, id: -1,
  uTintInk: { value: new THREE.Vector4(2, 2, 2, 2) }, uTintInkMain: { value: -1 }, uTintTone: { value: new THREE.Vector4(0, 0, 0, 0) } });
const NO_TAKE = { value: new THREE.Vector3(0, 0, 0) }, NO_TAKE2 = { value: new THREE.Vector2(2, 2) }, NO_PMAIN = { value: new THREE.Vector3(0, 0, 1) },
  NO_PRANGE = { value: new THREE.Vector4(2, 2, 2, 2) }, NO_PKEEP = { value: 0 };
// Called when a part is put in a slot (id < 0: none).
export function setPartId(slot, id, looks = []) {   // id: an added part's base; looks: its materials and paint (added.js lookOf)
  const t0 = (PART_TAKE[slot] || {})[id], sh = (PART_SHIFT[slot] || {})[id], u = partU(slot);
  const ts = !t0 ? [] : Array.isArray(t0[0]) ? t0 : [t0], t = ts[0], t2 = ts[1] || [720, 720];   // one range or two
  u.uTintTake.value.set(t ? 1 : 0, t ? t[0] / 360 : 0, t ? t[1] / 360 : 0);
  u.uTintTake2.value.set(t2[0] / 360, t2[1] / 360);
  u.uTintPMain.value.set(sh ? (sh.length > 3 ? 2 : 1) : 0, sh ? sh[0] / 360 : 0, sh && sh.length > 2 ? sh[2] : 1);
  const rg = sh ? sh[1] : [], a = rg[0] || [720, 720], b = rg[1] || [720, 720];
  u.uTintPRange.value.set(a[0] / 360, a[1] / 360, b[0] / 360, b[1] / 360);
  const k = (PART_INK[slot] || {})[id] || [1024, 1024, 1024, 1024];
  u.uTintInk.value.set(k[0] / 512, k[1] / 512, k[2] / 512, k[3] / 512);
  if (looks.length) { delete partKeepWant[slot]; u.uTintPKeepTex.value = looks[0].look.keep; u.uTintPKeepOn.value = 1; } else loadPartKeep(slot, id);
  u.id = id;
  u.looks = looks;
  syncPart(slot);
}
const PART_FIXED = { uTintMode: { value: 0 }, uTintSat: { value: 1 }, uTintLight: { value: 1 }, uTintGrey: { value: 0.25 },
  uTintDark: { value: 0.025 }, uTintStr: { value: 1 } };
function showLooks(u) { for (const { mat, look } of u.looks || []) mat.map = u.uTintOn.value ? look.picked : look.plain; }
const OWN_STEP = 1;   // of STEPS: White on the Banshee Bomb. Copy in the port's robocol.c
let partsOn = false;
export function syncParts(on) { partsOn = on; for (const s in partColour) syncPart(s); }
function syncPart(s) {
    const u = partU(s), own = u.looks?.[0]?.look.original ?? -1;   // an added part's Original may be one of the colours (added.js)
    let h = partsOn ? partHue(partColour[s]) : -1;
    if (h < 0) h = own;
    u.uTintOn.value = h >= 0 ? 1 : 0;
    showLooks(u);
    u.uTintHue.value = Math.max(h, 0) / 360;
    setTone(u.uTintTone.value, h);
    if (h === own && partsOn && partColour[s]) u.uTintTone.value.fromArray(STEPS[OWN_STEP]);   // that colour picked: darker, or it would be Original again (Raven)
    if (h > 360 && u.id >= 0) loadPaint(u, s + '_' + String(u.id).padStart(2, '0'));
}
export function partsToHash() {
  const v = Object.values(partColour);
  return v.some(k => k) ? v.join(',') : '';
}
export function partsFromHash(str) {
  const v = (str || '').split(',').map(Number);
  Object.keys(partColour).forEach((s, i) => {
    const k = v[i];
    partColour[s] = PART_LIST[k] ? k : 0;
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
// DARKER for the robo, base and extra colour shown: x lightness times this (1: none), y 1: dull colours too, 2: every
// texel, z the same in the PIECE box, w LIGHT_TOP
const DARK = { value: new THREE.Vector4(1, 0, 1, 1) }, NO_DARK = { value: new THREE.Vector4(1, 0, 1, 1) };
const PIECE_BOX = { value: new THREE.Vector4(2, 2, 2, 2) };   // PIECE as INK_BOX below
let darkRow = {}, darkSplit = false, whiteStep = 0, gemSet = null;
const GEM_BOX_U = { value: new THREE.Vector4(2, 2, 2, 2) };   // GEM_BOX as PIECE_BOX above
const GEM_OWN = { value: new THREE.Vector4(0, 0, 0, 0) };   // GEM_SET for the robo, base and accent shown: hue (0..1), middle lightness (0: none), saturation, lightness
const SPLIT_ON = { value: 0 }, NO_SPLIT = { value: 0 };   // 1: z is for the light paint (SPLIT)
function syncDark() {
  const k = tint.hue > 360 ? Object.keys(darkRow).find(h => +h === tint.hue)
    : Object.keys(darkRow).find(h => h <= 360 && Math.abs((((tint.hue - h) % 360) + 540) % 360 - 180) <= NEAR);
  const [x, y, z = x, w = LIGHT_TOP] = k ? darkRow[k] : [1, 0];
  DARK.value.set(x, y, z, w);
  SPLIT_ON.value = darkSplit && k && darkRow[k].length > 2 ? 1 : 0;
  const white = tint.mode !== 'shift' && Math.round(tint.hue) === 400;
  if (white) U.uTintTone.value.set(...(STEPS[whiteStep] || STEPS[0]));   // this base's shade
  if (white && gemSet) GEM_OWN.value.set(gemSet[0] / 360, ...gemSet.slice(1)); else GEM_OWN.value.set(0, 0, 0, 0);
}
// SHIFTS' optional 5th value: those texels are not turned but take the accent lighter, l -> l + (1 - l) * this
const SHIFT_LIFT = { value: 0 };
const GEM = { value: 1 };   // the gems' lightness times this on the base shown (GEM_DARK below)
const INK_MAIN = { value: -1 };   // INK's optional 5th value (0..1), -1 none
// INK: a box of the body texture (0..1: x0, y0, x1, y1) where no texel comes out brighter than it was; 2s: none
const INK_BOX = { value: new THREE.Vector4(2, 2, 2, 2) };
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

// White, Black: how much of each texel is paint (red), a second colour (green) or painted lettering (blue),
// decided per painted area by the extract's tools/paint_maps.py. Texel by texel, highlights on paint came out white in the
// middle of black and the colour noise as speckle (Raven, 2026-12-22). Loaded when one of the two is picked.
const paintCache = new Map();
const PAINT = { uTintPaint: { value: BLANK }, uTintPaintOn: { value: 0 }, uTintPart: { value: 0 }, uTintSign: { value: 0 } };
let paintKey = '';
function loadPaint(u, key) {
  let e = paintCache.get(key);
  if (!e) {
    e = { ready: false, users: new Map() };
    paintCache.set(key, e);
    e.t = keepLoader.load('data/paint/' + key + '.png?v=' + Date.now(), () => {
      e.ready = true;
      for (const v of e.users.keys()) if (v.uTintPaint.value === e.t) v.uTintPaintOn.value = 1;
    });
    e.t.flipY = false; e.t.colorSpace = THREE.NoColorSpace;   // filtered smoothly, with mipmaps, like the texture itself
  }
  e.users.set(u, true);
  u.uTintPaint.value = e.t;
  u.uTintPaintOn.value = e.ready ? 1 : 0;
}
function syncPaint() { if (U.uTintTone.value.z > 0 && paintKey) loadPaint(PAINT, paintKey); }

// The body's second colour for this robo and base (SHIFTS), or none. Called when the robo or its game colour changes.
export function setShift(robo, colour) {
  const s = (SHIFTS[robo] || {})[colour];
  SHIFT.value.set(s ? 1 : 0, s ? s[0] / 360 : 0, s ? s[1] / 360 : 0, s ? s[2] / 360 : 0);
  SHIFT_DARK.value = s && s.length > 3 ? s[3] : 1;
  SHIFT_LIFT.value = s && s.length > 4 ? s[4] : 0;
  GEM.value = (GEM_DARK[robo] || {})[colour] || 1;
  const k = (INK[robo] || {})[colour];
  if (k) INK_BOX.value.set(k[0] / 512, k[1] / 512, k[2] / 512, k[3] / 512); else INK_BOX.value.set(2, 2, 2, 2);
  INK_MAIN.value = k && k.length > 4 ? k[4] / 360 : -1;
  darkRow = (DARKER[robo] || {})[colour] || {};
  darkSplit = SPLIT.has(robo);
  whiteStep = (SHADES[robo] || [])[colour] || 0;
  gemSet = (GEM_SET[robo] || {})[colour];
  GEM_BOX_U.value.set(...(GEM_BOX[robo] ? GEM_BOX[robo].map(v => v / 512) : [2, 2, 2, 2]));
  const pc = PIECE[robo];
  if (pc) PIECE_BOX.value.set(...pc.map(v => v / 512)); else PIECE_BOX.value.set(2, 2, 2, 2);
  syncDark();
  loadKeep(robo + '_' + colour);
  paintKey = 'r' + String(robo).padStart(2, '0') + '_c' + colour;
  PAINT.uTintSign.value = colour === 0 ? 1 : 0;
  syncPaint();
}
// The second model of View > Debug > Compare colors: the same robo and parts in their own colours. The materials share
// one set of uniforms, so the second is drawn by swapping its colours in for that draw (app.js draw).
export const second = { colour: 0, tint: { ...DEFAULTS }, parts: { gun: 0, bomb: 0, pod: 0, legs: 0 } };
export function drawSecond(robo, colour, body, parts, drawIt) {   // body, parts: Body Colors and Part Colors are on
  const t = { ...tint }, p = { ...partColour };
  Object.assign(tint, second.tint, body ? {} : { on: false });
  Object.assign(partColour, second.parts);
  setShift(robo, second.colour); syncUniforms(); syncParts(parts);
  try { drawIt(); } finally {
    Object.assign(tint, t);
    Object.assign(partColour, p);
    setShift(robo, colour); syncUniforms(); syncParts(parts);
  }
}
const U = {
  uTintOn: { value: 0 }, uTintMode: { value: 0 }, uTintHue: { value: 0 }, uTintSat: { value: 1 },
  uTintLight: { value: 1 }, uTintGrey: { value: 0.25 }, uTintDark: { value: 0.025 }, uTintStr: { value: 1 },
  uTintTone: { value: new THREE.Vector4(0, 0, 0, 0) }, uTintGemTurn: { value: 0 },
};

export function syncUniforms() {
  setTone(U.uTintTone.value, tint.mode === 'shift' ? -1 : Math.round(tint.hue));
  U.uTintGemTurn.value = (GEM_TURN[Math.round(tint.hue)] || 0) / 360;
  syncPaint();
  U.uTintOn.value = tint.on ? 1 : 0;
  U.uTintMode.value = tint.mode === 'shift' ? 1 : 0;
  U.uTintHue.value = (((tint.hue % 360) + 360) % 360) / 360;
  U.uTintSat.value = tint.sat;
  U.uTintLight.value = tint.light;
  U.uTintGrey.value = tint.grey;
  U.uTintDark.value = tint.dark;
  U.uTintStr.value = tint.strength;
  syncDark();
}

const PARS = `
uniform sampler2D uTintMask;
uniform float uTintMaskOn;
uniform vec4 uTintShift;   // x on, y..z hue range, w the base's main hue (0..1)
uniform float uTintShiftDark;   // lightness times this when the accent is near the main hue
uniform vec4 uTintDarker;   // DARKER: x lightness times this for this extra colour on this base, y 1: dull colours too,
                            // 2: every texel, z x's value in uTintPiece, w where lightening ends
uniform vec4 uTintPiece;    // PIECE: a box of the texture
uniform float uTintSplit;   // 1: z is for the light paint instead
uniform vec4 uTintGemBox;   // GEM_BOX
uniform vec4 uTintGemOwn;   // GEM_SET: hue, middle lightness (0: none), saturation, lightness
uniform float uTintGem;   // gems and lights: lightness times this
uniform float uTintShiftLift;   // > 0: the shifted range is not turned but lifted, l -> l + (1 - l) * this
uniform vec4 uTintInk;   // INK: in this box no texel gets brighter than it was
uniform float uTintInkMain;   // >= 0: darkened by its own hue's luma against this hue instead
uniform sampler2D uTintKeepTex;   // parts left alone on this robo and base (white)
uniform float uTintKeepOn;
uniform vec3 uTintTake;   // parts: x on, y..z a hue range (0..1) taken in full (PART_TAKE)
uniform vec2 uTintTake2;  // and a second range (2, 2: none)
uniform vec3 uTintPMain;   // parts: x on (2: the darker takes dull colours too), y the part's main hue, z lightness times this near it (PART_SHIFT)
uniform vec4 uTintPRange;  // parts: two hue ranges (xy, zw; from > to: round through 0) turned by colour - main
uniform sampler2D uTintPKeepTex;   // parts: pieces left alone (white), soft
uniform float uTintPKeepOn;
uniform sampler2D uTintPaint;   // White and Black: paint, second colour, lettering (loadPaint)
uniform float uTintPaintOn, uTintPart, uTintSign;   // sign: the lettering is on bare metal, so it takes the accent; else it stands out from it
uniform float uTintGemTurn;   // gems' own hue (GEM_TURN, 0..1)
uniform vec4 uTintTone;    // White, Black (PRESETS' tone): hue (0..1), saturation, k (0: a hue as usual), top
float crCurve(float l) { return (1.0 - pow(1.0 - clamp(l, 0.0, 1.0), uTintTone.z)) * uTintTone.w; }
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

export const LIGHT_TOP = 0.85;   // DARKER's usual 4th value
export const SPLIT_SAT = 0.5;    // the saturation a SPLIT robo's darkened light paint takes
// gems: the accent's hue turned by this many degrees (Raven, 2026-12-22), by accent: the same turn for all looked far bigger on Cyan, Teal and Orange (Raven); these look about equal (7 in OKLab, x 100), 25 at most
export const GEM_TURN = { 28: 10, 50: 11, 90: 25, 115: 25, 165: 18, 185: 9, 220: 12, 280: 13, 330: 18, 356: 20 };
// sampledDiffuseColor is linear here (sRGB textures are decoded when sampled); the HSL work is done in sRGB.
const TINT = `
  #define NEAR ${NEAR.toFixed(1)}
  #define SPLIT_SAT ${SPLIT_SAT.toFixed(2)}
  if (uTintOn > 0.5) {
    vec3 cs = crToSrgb(sampledDiffuseColor.rgb);
    vec3 h = crHsl(cs);
    bool tone = uTintTone.z > 0.0;
    float w = smoothstep(uTintGrey - 0.1, uTintGrey + 0.1, h.y);
    float gem = 0.0, lay = 0.0, trim = 0.0, trimHue = 0.0;
    if (uTintMaskOn > 0.5) {          // layer map: kept (0, 0, 0), accent (255, 255, 0), gem (255, 255, 255),
      vec3 mk = texture2D(uTintMask, vMapUv).rgb;   // trim (0, hue / 360 * 255, 255): a fixed hue, not the accent
      trim = step(0.5, mk.b) * (1.0 - step(0.5, mk.r));
      trimHue = mk.g;
      gem = mk.b * mk.r;
      vec2 gu = fract(vMapUv);
      if (uTintGemOwn.y > 0.0 && gu.x >= uTintGemBox.x && gu.y >= uTintGemBox.y && gu.x < uTintGemBox.z && gu.y < uTintGemBox.w) gem = 1.0;   // Ray Legend's hair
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
    if (uTintMode < 0.5) t.x = fract(t.x + gem * uTintGemTurn);   // gems and lights: a little off the accent
    bool inShift = uTintShift.x > 0.5 && uTintMode < 0.5 && trim < 0.5 && h.y > 0.2 && h.x >= uTintShift.y && h.x <= uTintShift.z;
    if (inShift && uTintShiftLift <= 0.0) t.x = fract(h.x + uTintHue - uTintShift.w);   // the second colour: turned by accent - main
    bool inPShift = uTintPMain.x > 0.5 && h.y > 0.2 && (crInRange(h.x, uTintPRange.xy) || crInRange(h.x, uTintPRange.zw));
    if (inPShift)
      t.x = fract(h.x + uTintHue - uTintPMain.y);             // a part's second colour: turned by part colour - main
    // how much a texel is a colour, for the darker accents below: by saturation, and near white by chroma too, where a
    // trace of colour counts as strong saturation and darkening would bring it out (Rahu III's white armour)
    float real = uTintPMain.x > 1.5 ? smoothstep(0.1, 0.2, h.y) : smoothstep(0.35, 0.45, h.y);
    if (h.z > 0.5) real *= smoothstep(0.08, 0.2, h.y * (1.0 - abs(2.0 * h.z - 1.0)));
    if (!tone && uTintPMain.x > 0.5 && abs(fract(uTintHue - uTintPMain.y + 0.5) - 0.5) <= NEAR / 360.0)
      t.z *= mix(1.0, uTintPMain.z, real);   // the part colour is its own: darker (colours only)
    if (!tone && uTintShift.x > 0.5 && uTintMode < 0.5 && trim < 0.5 && abs(fract(uTintHue - uTintShift.w + 0.5) - 0.5) <= NEAR / 360.0)
      t.z *= mix(1.0, uTintShiftDark, real);   // the accent is the base's own colour: darker
                                                                      // (colours only: silver as it is)
    vec2 pu = fract(vMapUv);
    float by = pu.x >= uTintPiece.x && pu.y >= uTintPiece.y && pu.x < uTintPiece.z && pu.y < uTintPiece.w ? uTintDarker.z : uTintDarker.x;
    float dm = h.y * (1.0 - abs(2.0 * h.z - 1.0));
    if ((by != 1.0 || uTintSplit > 0.5) && uTintMode < 0.5 && trim < 0.5) {   // named in DARKER: too close to a base
      if (!tone && dm < 0.002 && (uTintSplit < 0.5 || uTintDarker.z >= 1.0)) w = 0.0;   // pure greys stay, as in the port
      float rd = uTintDarker.y > 0.5 ? smoothstep(0.1, 0.2, h.y) : smoothstep(0.35, 0.45, h.y);
      if (h.z > 0.5) rd *= smoothstep(0.08, 0.2, dm);
      if (uTintDarker.y > 1.5) rd = 1.0;                                // pale paint evenly too (Chickenheart)
      if (uTintSplit > 0.5) {   // light paint by lightness, and the grey panel lines in it by low saturation (Seal Head)
        float q = max(smoothstep(0.58, 0.70, h.z), (1.0 - smoothstep(0.2, 0.3, h.y)) * smoothstep(0.3, 0.45, h.z));
        by = mix(by, uTintDarker.z, q);
        rd = mix(rd, 1.0, q);
        if (uTintDarker.z < 1.0) t.y = mix(t.y, SPLIT_SAT, smoothstep(0.45, 0.7, h.z) * smoothstep(0.008, 0.024, dm));   // its own is noise near white: blotches
      }
      if (by > 1.0) rd *= clamp(1.0 - h.z / uTintDarker.w, 0.0, 1.0);   // lighter: lights do not wash out to white
      t.z *= 1.0 + (by - 1.0) * rd;
    }
    if (trim > 0.5) t.x = trimHue;                           // trim lines: their fixed hue on every base
    if (inShift && uTintShiftLift > 0.0 && !tone) t.z += (1.0 - t.z) * uTintShiftLift;   // or kept as the accent, lighter
    t.z = min(t.z * mix(1.0, uTintGem, gem), 1.0);                        // gems and lights: their own lightness
    if (uTintPKeepOn > 0.5) w *= 1.0 - texture2D(uTintPKeepTex, vMapUv).r;   // a part's pieces left alone
    vec3 was = cs, paint = vec3(0.0);
    vec3 to = crRgb(t);
    if (tone && trim < 0.5) {   // White, Black
      paint = texture2D(uTintPaint, vMapUv).rgb;
      float p = paint.r;                                       // how much of a colour the texel is
      if (uTintPart > 0.5) {                                   // a part: bare metal keeps its own tint too
        w = p * uTintStr * (uTintPKeepOn > 0.5 ? 1.0 - texture2D(uTintPKeepTex, vMapUv).r : 1.0);
        p = 1.0;
      }
      if (uTintPaintOn < 0.5) { w = 0.0; paint = vec3(0.0); }  // still loading
      if (uTintDarker.y > 1.5) p = 1.0;
      to = crRgb(vec3(uTintTone.x, uTintTone.y * p, mix(t.z, crCurve(t.z), p)));
      if (paint.g > 0.0) {                                     // second colours
        float d0 = h.x - (uTintPart > 0.5 ? uTintPMain.y : uTintShift.w);
        to = mix(to, uTintTone.y > 0.0 ? crRgb(vec3(fract(uTintTone.x + d0 + 1.0), h.y, h.z)) : was, paint.g);
      }
      if (gem > 0.5) {
        float g = min(h.z * uTintGem, 1.0);
        if (uTintTone.y == 0.0 && uTintTone.w < 0.5) g = (1.0 - (1.0 - g) * (1.0 - g)) * 0.96;   // Black: bright silver
        to = crRgb(vec3(fract(uTintTone.x + uTintGemTurn), uTintTone.y > 0.0 ? h.y : 0.0, g));
        if (uTintGemOwn.y > 0.0) to = crRgb(vec3(uTintGemOwn.x, uTintGemOwn.z, h.z < uTintGemOwn.y ? uTintGemOwn.w * h.z / uTintGemOwn.y : uTintGemOwn.w + 0.3 * (h.z - uTintGemOwn.y) / (1.0 - uTintGemOwn.y)));
      }
    }
    cs = mix(cs, to, w);
    if (paint.b > 0.0) {   // DANGER, readable on White and Black
      vec3 word = uTintSign > 0.5 ? crRgb(vec3(uTintTone.x, uTintTone.y, crCurve(uTintTone.z > 2.5 ? 0.8 : 0.3))) : vec3(uTintTone.w > 0.6 ? 0.08 : 0.85);
      cs = mix(cs, word, paint.b);
    }
    vec2 iu = fract(vMapUv);
    if (!tone && iu.x >= uTintInk.x && iu.y >= uTintInk.y && iu.x < uTintInk.z && iu.y < uTintInk.w) {   // lettering stays readable
      vec3 lw = vec3(0.2126, 0.7152, 0.0722);
      float ya = dot(was * was, lw), yb = dot(cs * cs, lw);
      if (uTintInkMain >= 0.0) {
        vec3 mn = crRgb(vec3(uTintInkMain, h.y, h.z));
        float ym = dot(mn * mn, lw);
        if (ym > ya) cs *= ya / ym;
      } else if (yb > ya) cs *= sqrt(ya / yb);
    }
    sampledDiffuseColor.rgb = crToLinear(cs);
  }
`;

// Called on every robo-body material once it has been cloned for the scene, and on every part material (part = its
// slot: gun, bomb, pod or legs), each cloned too, so a part's colour never reaches the cache or the target dummy.
export function installTint(m, part = false) {
  if (!m.map) return;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uTintMask: MASK, uTintMaskOn: part ? NO_MASK : MASK_ON, uTintShift: part ? NO_SHIFT : SHIFT, uTintShiftDark: SHIFT_DARK, uTintDarker: part ? NO_DARK : DARK, uTintGemOwn: GEM_OWN, uTintGemBox: GEM_BOX_U, uTintPiece: PIECE_BOX, uTintSplit: part ? NO_SPLIT : SPLIT_ON, uTintShiftLift: SHIFT_LIFT, uTintGem: GEM, uTintInk: INK_BOX, uTintInkMain: INK_MAIN,
      uTintKeepTex: KEEP_TEX, uTintKeepOn: part ? NO_KEEP : KEEP_ON, uTintTake: NO_TAKE, uTintTake2: NO_TAKE2, uTintPMain: NO_PMAIN, uTintPRange: NO_PRANGE,
      uTintPKeepTex: KEEP_TEX, uTintPKeepOn: NO_PKEEP, ...PAINT },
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
// Gems and lights, a layer of their own under the extra colour (Raven, 2026-12-20): a hue range (degrees) in the robo's Original
// colour, by robo index; lightness times GEM_DARK, by base (Raven, 2026-12-22). The bases paint
// them lighter or darker; these bring them to the same depth. Copies in the extract's accent_sheet.py and robo_tex.py.
export const GEM_DARK = { 0: [0.98, 0.75, 0.94, 1.07, 0.89], 26: [1.32, 0.92, 1.09, 1.3, 0.98] };
export const GEMS = {
  0: [80, 175],                                 // Ray 01: green gems and strips
  26: [80, 175],                                // Ray Warrior: the same
};

// Painted lettering kept readable (Raven, 2026-12-21): by robo index, then by base: a box (x0, y0, x1, y1) in 512 x 512
// body-texture texels where no texel comes out brighter (luma, with squared channels) than it was. At the same HSL
// lightness, yellow to cyan are as bright as the grey behind the dark red letters. Copies in the extract's
// accent_sheet.py and robo_tex.py. An optional 5th value, the base's main hue, for lettering on a coloured body that takes
// the accent too: texels are darkened by the luma their own hue has against the main hue (red on yellow: dark letters).
export const INK = {
  25: { 0: [0, 96, 327, 268],                   // Oil Can: DANGER and the paint runs on the barrel, Original base
        4: [0, 96, 327, 268, 48] },             // and Yellow
};

// Second colours hue-shifted with the extra colour instead of set to it (Raven, 2026-12-20): by robo index, then by
// base (game colour): a hue range (degrees) in that base's texture and the base's main hue. Those texels turn by
// (extra colour - main hue), keeping their contrast. Copies in the extract's accent_sheet.py and robo_tex.py.
export const SHIFTS = {
  5: { 0: [325, 358, 50] },                     // Sol, Original base: the red lens (main colour gold)
  14: { 0: [361, 361, 211, 0.7], 2: [361, 361, 220, 0.7] },   // Halberd, Original and Blue: the Blue accent darker (361: no hues turned)
  15: { 0: [180, 260, 38] },                    // Criminal, Original base: the blue parts (main colour orange)
  17: { 0: [0, 360, 225, 0.7] },                // Juggler, Original base: every hue turned (main colour blue); Blue darker
  20: { 0: [235, 290, 95, 0.7],                 // Breaker, Original base: the purple parts (main colour green); Lime darker
        3: [45, 70, 85, 1, 0.35] },             // Breaker, Green base: the yellow-green parts lighter (not turned)
  22: { 0: [10, 60, 235] },                     // Dour Head, Original base: the orange parts (main colour navy)
  29: { 0: [200, 290, 308] },                   // Athena, Original base: the purple parts (main colour the body's pale pink-lilac)
  30: { 0: [0, 360, 348, 0.55], 1: [0, 360, 344], 2: [0, 360, 216] },   // Rahu I, Original/Red/Blue: every hue turned from the body (the multicoloured cables); all three: Red darker on Original (Raven)
  31: { 0: [0, 360, 349, 0.55], 1: [0, 360, 347], 2: [0, 360, 221], 4: [0, 360, 43] },   // Rahu II, all but Green: the same
  32: { 0: [0, 360, 349, 0.55], 1: [0, 360, 347], 2: [0, 360, 220], 4: [0, 360, 43] },   // Rahu III: the same as Rahu II
};

// Extra colours that hardly changed their own base, darker (Raven, 2026-12-22): by robo index, then by base, then by the
// extra colour's hue: [lightness times this, 1: dull colours too]. Colours only (silver stays as it is), as SHIFTS' 4th
// value. Up to four values: [lightness times this, 0 colours only / 1 dull colours too / 2 every texel that takes the
// accent, the same inside the robo's PIECE box or on a SPLIT robo's light paint, LIGHT_TOP]; over 1 lightens instead, less and less up to LIGHT_TOP.
// Copies in the extract's accent_sheet.py and robo_tex.py (DARKER, PIECE, SPLIT).
export const SPLIT = new Set([21]);                       // two-tone robos: light paint told from the main paint by lightness
export const PIECE = { 33: [99, 0, 254, 150] };           // of 512: Chickenheart's comb and wattle
const every = (row, own = {}) => ({ ...Object.fromEntries(PRESETS.map(p => [p.hue, row])), ...own });
export const DARKER = {
  1: { 0: { 356: [0.7, 1] }, 2: { 220: [0.5, 1] }, 3: { 220: [2, 1] } },   // Splendor: Red on Original, Blue on Blue, Blue on Green lighter (Raven)
  4: { 0: { 356: [0.7, 0] } },                            // Earth: Red on Original
  5: { 0: { 50: [0.7, 0] }, 3: { 90: [0.7, 1] } },        // Sol: Yellow on Original, Lime on Green
  6: { 3: { 90: [0.6, 1] } },                             // Metal Ape: Lime on Green
  7: { 3: { 90: [0.7, 0] } },                             // Metal Bear: Lime on Green
  9: { 0: { 356: [0.7, 0] } },                            // Swift: Red on Original
  13: { 3: { 90: [0.7, 0] } },                            // Glaive: Lime on Green
  16: { 3: { 90: [0.7, 0] } },                            // Buggy: Lime on Green
  18: { 0: { 220: [0.7, 0] }, 3: { 90: [0.7, 0] } },      // Defender: Blue on Original, Lime on Green
  19: { 0: { 280: [0.7, 0], 330: [0.7, 0] } },            // Seeker: Purple on Original, Pink on Original
  20: { 0: { 115: [0.7, 0] } },                           // Breaker: Green on Original
  21: { 0: { 28: [0.7, 0] }, 1: every([1.6, 1, 1]),       // Seal Head: Orange on Original; Raven: Red base lighter,
    2: every([0.65, 1, 0.5]),                             // Blue base darker,
    3: every([0.55, 1, 1], { 90: [0.55, 1, 0.7] }),       // Green base: the main paint (dark brown in Original) darker,
    4: every([1, 1, 0.7]) },                              // Yellow base: the light paint (tan in Original) darker
  22: { 3: { 90: [0.7, 1] } },                            // Dour Head: Lime on Green
  23: { 0: { 356: [0.7, 1] } },                           // Tank Head: Red on Original
  24: { 3: { 90: [0.7, 0] } },                            // Ray Legend: Lime on Green
  25: { 0: { 356: [0.55, 1] } },                          // Oil Can: Red on Original
  27: { 3: { 90: [0.7, 1] } },                            // Rakansen: Lime on Green
  28: { 3: { 90: [0.7, 1] } },                            // Ruhiel: Lime on Green
  29: { 0: { 330: [0.7, 1] } },                           // Athena: Pink on Original
  30: { 1: { 330: [0.7, 1] } },                           // Rahu I: Pink on Red
  33: { 1: every([1.7, 2, 1.7, 1]), 2: every([0.65, 2]),  // Chickenheart (Raven): Red base lighter, Blue base darker,
    3: every([1, 2, 0.5], { 90: [0.7, 1, 0.5] }),         // Green base: the comb and wattle (red in Original) darker,
    4: every([1.6, 2, 1, 1]) },                           // Yellow base: the rest (white in Original) lighter
};

// White on a robo is one accent running from white over greys to black, a shade for each base (Raven, 2026-12-22: with White and
// Black as two accents the five bases looked much alike). STEPS: white, light grey, grey, dark grey, black, as PRESETS' tone; SHADES: by
// robo, the step on Original, Red, Blue, Green, Yellow, dealt out so that the closest two are as far apart as can be. Copies of the
// extract's accent_sheet.py. Parts have one texture, so they keep White and Black as two colours.
export const STEPS = [[0, 0, 3, 0.96], [0, 0, 2.5, 0.74], [0, 0, 2.1, 0.54], [0, 0, 1.8, 0.36], [0, 0, 1.6, 0.19]];
export const SHADES = {
  0: [0, 1, 3, 2, 4],   // Ray 01
  1: [3, 0, 1, 2, 4],   // Splendor
  2: [4, 0, 3, 2, 1],   // Glory
  3: [0, 1, 3, 4, 2],   // Milky Way
  4: [2, 0, 3, 1, 4],   // Earth
  5: [3, 0, 1, 4, 2],   // Sol
  6: [1, 2, 3, 0, 4],   // Metal Ape
  7: [4, 2, 0, 1, 3],   // Metal Bear
  8: [3, 0, 1, 2, 4],   // Metal Ox
  9: [2, 0, 3, 1, 4],   // Swift
  10: [0, 1, 3, 4, 2],   // Shrike
  11: [0, 2, 1, 3, 4],   // Peregrine
  12: [1, 3, 2, 4, 0],   // Javelin
  13: [4, 3, 2, 1, 0],   // Glaive
  14: [3, 0, 1, 4, 2],   // Halberd
  15: [3, 1, 0, 4, 2],   // Criminal
  16: [2, 1, 0, 4, 3],   // Buggy
  17: [1, 0, 3, 2, 4],   // Juggler
  18: [0, 3, 2, 4, 1],   // Defender
  19: [0, 2, 3, 1, 4],   // Seeker
  20: [3, 4, 2, 0, 1],   // Breaker
  21: [4, 0, 3, 2, 1],   // Seal Head
  22: [4, 3, 2, 1, 0],   // Dour Head
  23: [0, 1, 3, 2, 4],   // Tank Head
  24: [1, 2, 3, 4, 0],   // Ray Legend
  25: [3, 1, 2, 0, 4],   // Oil Can
  26: [3, 0, 2, 1, 4],   // Ray Warrior
  27: [3, 4, 0, 2, 1],   // Rakansen
  28: [3, 0, 2, 4, 1],   // Ruhiel
  29: [3, 0, 1, 2, 4],   // Athena
  30: [0, 4, 2, 1, 3],   // Rahu I
  31: [0, 4, 3, 2, 1],   // Rahu II
  32: [0, 3, 2, 4, 1],   // Rahu III
  33: [0, 2, 4, 1, 3],   // Chickenheart
};

// Gems with a colour of their own under White (Raven, 2026-12-22): by robo, then base: hue, the chest gem's lightness there, and the
// saturation and lightness of the colour, which that chest gem comes out as exactly. A copy of GEM_SET in the extract's accent_sheet.py.
export const GEM_SET = {
  0: { 1: [356, 0.76, 1, 0.5], 2: [210.12, 0.54, 1, 0.5], 3: [115, 0.44, 1, 0.5], 4: [50, 0.61, 1, 0.5] },   // Ray 01: #007FFF on Blue, and turned to red, green and yellow on those bases
  26: { 0: [210.12, 0.38, 1, 0.5], 1: [356, 0.39, 0.742, 0.349], 2: [211.36, 0.37, 0.742, 0.349], 3: [115, 0.35, 0.742, 0.349], 4: [50, 0.39, 0.742, 0.349] },   // Ray Warrior: #007FFF on Original, #17569B on Blue, and that one turned
  24: { 1: [356, 0.565, 0.748, 0.58], 2: [212.25, 0.463, 0.748, 0.58], 3: [115, 0.445, 0.748, 0.58], 4: [50, 0.557, 0.748, 0.58] },   // Ray Legend's hair: #448EE4 on Blue, and turned
};
export const GEM_BOX = { 24: [191, 384, 201, 512] };   // a box of the texture (512 x 512) that takes GEM_SET like a gem: Ray Legend's hair, a strip of its own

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
  if (n[0] === 403) n[0] = 400;   // Black, in an older load out or link: part of White now
  if (n[0] > 360 && !PRESETS.some(q => q.hue === n[0])) { tint.on = false; return; }   // Tan or Brown, in an older load out or link: none
  Object.assign(tint, { on: true, mode: p[0] === 's' ? 'shift' : 'set', hue: n[0], sat: n[1], light: n[2], grey: n[3],
    dark: n[4], strength: n[5], parts: n[6] === 1 });
}
