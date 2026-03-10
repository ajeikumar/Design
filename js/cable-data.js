/**
 * cable-data.js
 * IEC Standard Cable Data for Cable Size Calculator
 *
 * References:
 *   IEC 60364-5-52:2009  - Wiring system installation and selection
 *   IEC 60228:2004       - Conductors of insulated cables
 *   IEC 60502-1:2004     - LV power cables (≤1 kV)
 *   IEC 60502-2:2014     - MV power cables (>1 kV to 30 kV)
 *   IEC 60840:2020       - HV cables (>30 kV to ≤150 kV)
 */

// ─────────────────────────────────────────────────────────────────────────────
// 1. CONDUCTOR CROSS-SECTION LISTS (mm²)
// ─────────────────────────────────────────────────────────────────────────────
const LV_SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630];
const MV_SIZES = [50, 70, 95, 120, 150, 185, 240, 300, 400, 500, 630];

// ─────────────────────────────────────────────────────────────────────────────
// 2. LV CABLE CURRENT RATINGS (A) — IEC 60364-5-52:2009
//    Copper conductor, PVC insulation (70 °C), 30 °C ambient
//    3-loaded conductors (3-phase)
//
//    Installation methods:
//      A  — in conduit in thermally insulating wall
//      B  — in conduit on wall / in masonry
//      C  — clipped direct (on wall / cable tray)
//      D  — in duct or direct buried (underground)
//      E  — free air (multi-core cable)
//      F  — free air (single-core cables, flat touching)
// ─────────────────────────────────────────────────────────────────────────────
const RATING_PVC_CU = {
  //  mm²:  { A,    B,    C,    D,    E,    F   }
  1.5:   { A: 13,   B: 15.5, C: 17.5, D: 22,   E: 23,   F: 23   },
  2.5:   { A: 17.5, B: 21,   C: 24,   D: 29,   E: 31,   F: 31   },
  4:     { A: 23,   B: 28,   C: 32,   D: 38,   E: 42,   F: 42   },
  6:     { A: 29,   B: 36,   C: 41,   D: 47,   E: 54,   F: 54   },
  10:    { A: 39,   B: 50,   C: 57,   D: 63,   E: 75,   F: 75   },
  16:    { A: 52,   B: 68,   C: 76,   D: 81,   E: 100,  F: 100  },
  25:    { A: 68,   B: 89,   C: 96,   D: 104,  E: 127,  F: 132  },
  35:    { A: 83,   B: 110,  C: 119,  D: 125,  E: 158,  F: 165  },
  50:    { A: 99,   B: 134,  C: 144,  D: 148,  E: 192,  F: 202  },
  70:    { A: 125,  B: 171,  C: 184,  D: 183,  E: 246,  F: 261  },
  95:    { A: 150,  B: 207,  C: 223,  D: 216,  E: 298,  F: 317  },
  120:   { A: 172,  B: 239,  C: 259,  D: 246,  E: 346,  F: 371  },
  150:   { A: 198,  B: 275,  C: 299,  D: 278,  E: 394,  F: 424  },
  185:   { A: 226,  B: 314,  C: 341,  D: 312,  E: 450,  F: 485  },
  240:   { A: 261,  B: 370,  C: 403,  D: 361,  E: 538,  F: 581  },
  300:   { A: 298,  B: 426,  C: 464,  D: 408,  E: 621,  F: 671  },
  400:   { A: null, B: null, C: 546,  D: null, E: 754,  F: 815  },
  500:   { A: null, B: null, C: 629,  D: null, E: 868,  F: 940  },
  630:   { A: null, B: null, C: 742,  D: null, E: 1005, F: 1087 }
};

// Copper / XLPE (90 °C) — IEC 60364-5-52, same installation methods
const RATING_XLPE_CU = {
  1.5:   { A: 14.5, B: 18,   C: 19.5, D: 25,   E: 26,   F: 26   },
  2.5:   { A: 19.5, B: 24,   C: 27,   D: 33,   E: 36,   F: 36   },
  4:     { A: 26,   B: 32,   C: 36,   D: 43,   E: 49,   F: 49   },
  6:     { A: 34,   B: 41,   C: 46,   D: 53,   E: 63,   F: 63   },
  10:    { A: 46,   B: 57,   C: 63,   D: 71,   E: 86,   F: 86   },
  16:    { A: 61,   B: 76,   C: 85,   D: 92,   E: 115,  F: 115  },
  25:    { A: 80,   B: 101,  C: 112,  D: 118,  E: 149,  F: 157  },
  35:    { A: 99,   B: 125,  C: 138,  D: 143,  E: 185,  F: 196  },
  50:    { A: 119,  B: 151,  C: 168,  D: 169,  E: 225,  F: 238  },
  70:    { A: 151,  B: 192,  C: 213,  D: 210,  E: 289,  F: 308  },
  95:    { A: 182,  B: 232,  C: 258,  D: 249,  E: 352,  F: 375  },
  120:   { A: 210,  B: 269,  C: 299,  D: 285,  E: 410,  F: 439  },
  150:   { A: 240,  B: 307,  C: 344,  D: 322,  E: 473,  F: 508  },
  185:   { A: 273,  B: 351,  C: 392,  D: 362,  E: 542,  F: 584  },
  240:   { A: 321,  B: 413,  C: 461,  D: 421,  E: 641,  F: 692  },
  300:   { A: 367,  B: 474,  C: 530,  D: 476,  E: 741,  F: 800  },
  400:   { A: null, B: null, C: 635,  D: null, E: 895,  F: 967  },
  500:   { A: null, B: null, C: 730,  D: null, E: 1030, F: 1113 },
  630:   { A: null, B: null, C: 852,  D: null, E: 1201, F: 1294 }
};

// Aluminium / PVC (70 °C)
const RATING_PVC_AL = {
  16:    { A: 40,   B: 52,   C: 59,   D: 63,   E: 77,   F: 77   },
  25:    { A: 52,   B: 68,   C: 73,   D: 81,   E: 98,   F: 101  },
  35:    { A: 63,   B: 84,   C: 90,   D: 96,   E: 121,  F: 127  },
  50:    { A: 75,   B: 101,  C: 110,  D: 113,  E: 148,  F: 155  },
  70:    { A: 95,   B: 129,  C: 140,  D: 140,  E: 188,  F: 200  },
  95:    { A: 114,  B: 156,  C: 170,  D: 166,  E: 228,  F: 242  },
  120:   { A: 132,  B: 179,  C: 197,  D: 189,  E: 264,  F: 282  },
  150:   { A: 151,  B: 206,  C: 227,  D: 213,  E: 301,  F: 323  },
  185:   { A: 172,  B: 236,  C: 259,  D: 240,  E: 343,  F: 369  },
  240:   { A: 200,  B: 278,  C: 305,  D: 277,  E: 409,  F: 441  },
  300:   { A: 229,  B: 320,  C: 352,  D: 314,  E: 471,  F: 508  },
  400:   { A: null, B: null, C: 414,  D: null, E: 572,  F: 617  },
  500:   { A: null, B: null, C: 476,  D: null, E: 658,  F: 710  },
  630:   { A: null, B: null, C: 561,  D: null, E: 762,  F: 824  }
};

// Aluminium / XLPE (90 °C)
const RATING_XLPE_AL = {
  16:    { A: 47,   B: 60,   C: 66,   D: 71,   E: 88,   F: 88   },
  25:    { A: 61,   B: 78,   C: 86,   D: 91,   E: 114,  F: 120  },
  35:    { A: 76,   B: 96,   C: 106,  D: 110,  E: 141,  F: 150  },
  50:    { A: 90,   B: 115,  C: 128,  D: 130,  E: 171,  F: 182  },
  70:    { A: 115,  B: 147,  C: 163,  D: 161,  E: 218,  F: 234  },
  95:    { A: 138,  B: 178,  C: 197,  D: 192,  E: 264,  F: 284  },
  120:   { A: 160,  B: 206,  C: 230,  D: 220,  E: 308,  F: 331  },
  150:   { A: 183,  B: 236,  C: 263,  D: 249,  E: 352,  F: 380  },
  185:   { A: 210,  B: 272,  C: 303,  D: 280,  E: 406,  F: 440  },
  240:   { A: 246,  B: 320,  C: 358,  D: 327,  E: 482,  F: 523  },
  300:   { A: 281,  B: 367,  C: 413,  D: 371,  E: 557,  F: 605  },
  400:   { A: null, B: null, C: 492,  D: null, E: 671,  F: 730  },
  500:   { A: null, B: null, C: 567,  D: null, E: 773,  F: 842  },
  630:   { A: null, B: null, C: 661,  D: null, E: 900,  F: 981  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. MV CABLE CURRENT RATINGS (A) — IEC 60502-2
//    Copper / XLPE, single-core cables, 20 °C ground / 30 °C air
//    (values approximate for 3.3 kV–33 kV; confirm with manufacturer above 33 kV)
// ─────────────────────────────────────────────────────────────────────────────
const MV_RATING = {
  //  mm²:  { air (trefoil), air (flat), buried }
  50:    { air_trefoil: 210, air_flat: 240, buried: 180 },
  70:    { air_trefoil: 265, air_flat: 305, buried: 225 },
  95:    { air_trefoil: 325, air_flat: 375, buried: 275 },
  120:   { air_trefoil: 375, air_flat: 430, buried: 315 },
  150:   { air_trefoil: 430, air_flat: 495, buried: 360 },
  185:   { air_trefoil: 490, air_flat: 570, buried: 410 },
  240:   { air_trefoil: 575, air_flat: 670, buried: 475 },
  300:   { air_trefoil: 660, air_flat: 770, buried: 540 },
  400:   { air_trefoil: 770, air_flat: 905, buried: 625 },
  500:   { air_trefoil: 880, air_flat: 1040, buried: 710 },
  630:   { air_trefoil: 1010, air_flat: 1200, buried: 805 }
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. CONDUCTOR RESISTANCE AND REACTANCE (Ω/km)
//    Resistance at operating temperature; reactance typical for LV multi-core
// ─────────────────────────────────────────────────────────────────────────────
// Copper conductor AC resistance at 70 °C (IEC 60228 Class 2)
const R_CU_70 = {
  1.5: 14.48, 2.5: 8.71,  4: 5.45,   6: 3.63,
  10:  2.19,  16:  1.38,  25: 0.87,  35: 0.627,
  50:  0.463, 70:  0.321, 95: 0.232, 120: 0.184,
  150: 0.148, 185: 0.119, 240: 0.0924, 300: 0.0755,
  400: 0.0565, 500: 0.0453, 630: 0.0366
};

// Copper conductor AC resistance at 90 °C (XLPE cables)
const R_CU_90 = Object.fromEntries(
  Object.entries(R_CU_70).map(([k, v]) => [k, +(v * 1.068).toFixed(5)])
);

// Aluminium conductor AC resistance at 70 °C
const R_AL_70 = {
  16:  2.30,  25:  1.44,  35:  1.04,  50:  0.772,
  70:  0.537, 95:  0.383, 120: 0.306, 150: 0.245,
  185: 0.197, 240: 0.154, 300: 0.126, 400: 0.0941,
  500: 0.0753, 630: 0.0610
};

// Aluminium conductor AC resistance at 90 °C
const R_AL_90 = Object.fromEntries(
  Object.entries(R_AL_70).map(([k, v]) => [k, +(v * 1.068).toFixed(5)])
);

// Typical reactance (Ω/km) for LV multi-core armoured cables
const X_LV = {
  1.5: 0.110, 2.5: 0.107, 4: 0.100, 6: 0.094,
  10: 0.090,  16: 0.085,  25: 0.082, 35: 0.080,
  50: 0.078,  70: 0.075,  95: 0.074, 120: 0.073,
  150: 0.072, 185: 0.071, 240: 0.070, 300: 0.070,
  400: 0.069, 500: 0.068, 630: 0.068
};

// Typical reactance (Ω/km) for MV XLPE single-core cables (approximate)
const X_MV = {
  50: 0.121, 70: 0.113, 95: 0.105, 120: 0.100,
  150: 0.096, 185: 0.091, 240: 0.086, 300: 0.083,
  400: 0.079, 500: 0.075, 630: 0.072
};

// ─────────────────────────────────────────────────────────────────────────────
// 5. CORRECTION FACTORS — IEC 60364-5-52
// ─────────────────────────────────────────────────────────────────────────────

// 5a. Ambient temperature correction (Ca)
//     PVC insulation: rated at 30 °C ambient, 70 °C conductor
//     XLPE insulation: rated at 30 °C ambient, 90 °C conductor
const CA_PVC = {
  10: 1.22, 15: 1.17, 20: 1.12, 25: 1.06,
  30: 1.00, 35: 0.94, 40: 0.87, 45: 0.79,
  50: 0.71, 55: 0.61, 60: 0.50
};

const CA_XLPE = {
  10: 1.15, 15: 1.12, 20: 1.08, 25: 1.04,
  30: 1.00, 35: 0.96, 40: 0.91, 45: 0.87,
  50: 0.82, 55: 0.76, 60: 0.71, 65: 0.65,
  70: 0.58, 75: 0.50, 80: 0.41
};

// 5b. Grouping correction (Cg) — cables touching, same installation method
const CG_TABLE = [
  { min: 1,  max: 1,  factor: 1.00 },
  { min: 2,  max: 2,  factor: 0.80 },
  { min: 3,  max: 3,  factor: 0.70 },
  { min: 4,  max: 4,  factor: 0.65 },
  { min: 5,  max: 5,  factor: 0.60 },
  { min: 6,  max: 6,  factor: 0.57 },
  { min: 7,  max: 7,  factor: 0.54 },
  { min: 8,  max: 8,  factor: 0.52 },
  { min: 9,  max: 9,  factor: 0.50 },
  { min: 10, max: 12, factor: 0.45 },
  { min: 13, max: 16, factor: 0.41 },
  { min: 17, max: 20, factor: 0.38 }
];

// 5c. Soil thermal resistivity correction (Cs) for underground cables
//     Reference: 2.5 K·m/W
const CS_TABLE = [
  { rho: 1.0, factor: 1.18 },
  { rho: 1.5, factor: 1.10 },
  { rho: 2.0, factor: 1.05 },
  { rho: 2.5, factor: 1.00 },
  { rho: 3.0, factor: 0.96 },
  { rho: 3.5, factor: 0.93 }
];

// ─────────────────────────────────────────────────────────────────────────────
// 6. SHORT-CIRCUIT WITHSTAND CONSTANTS (k) — IEC 60364-4-43 / IEC 60364-5-54
//    S_min (mm²) = (I_sc × √t) / k
// ─────────────────────────────────────────────────────────────────────────────
const SC_K = {
  CU_PVC:  115,   // copper, PVC ins.  (70→160 °C)
  CU_XLPE: 143,   // copper, XLPE ins. (90→250 °C)
  AL_PVC:  74,    // aluminium, PVC ins.
  AL_XLPE: 94     // aluminium, XLPE ins.
};

// ─────────────────────────────────────────────────────────────────────────────
// 7. MV INSULATION LEVELS — IEC 60502-2
// ─────────────────────────────────────────────────────────────────────────────
const MV_INSULATION = {
  '3.3':  { uo_u: '1.9/3.3 kV',  u0: 1.9  },
  '6.6':  { uo_u: '3.8/6.6 kV',  u0: 3.8  },
  '11':   { uo_u: '6.35/11 kV',  u0: 6.35 },
  '22':   { uo_u: '12.7/22 kV',  u0: 12.7 },
  '33':   { uo_u: '19.1/33 kV',  u0: 19.1 },
  '66':   { uo_u: '38.1/66 kV',  u0: 38.1 },
  '110':  { uo_u: '64/110 kV',   u0: 64   },
  '132':  { uo_u: '76.2/132 kV', u0: 76.2 }
};

// ─────────────────────────────────────────────────────────────────────────────
// 8. APPROXIMATE CABLE PRICES (INR per metre, inclusive of GST, 2024–25)
//    Source: Polycab, KEI, Havells catalogue indicative rates
//    Note: Actual prices vary by manufacturer, quantity and region.
//          Always obtain current quotations from authorised dealers.
// ─────────────────────────────────────────────────────────────────────────────

// LV 1.1 kV grade, 3-core, armoured
const PRICE_LV_3C_ARMOURED_CU_PVC = {
  1.5: 70,   2.5: 110,  4: 165,   6: 240,
  10:  385,  16:  590,  25: 910,  35: 1230,
  50:  1700, 70:  2350, 95: 3150, 120: 3980,
  150: 4900, 185: 5950, 240: 7700, 300: 9600
};

const PRICE_LV_3C_ARMOURED_CU_XLPE = {
  1.5: 90,   2.5: 135,  4: 200,   6: 285,
  10:  460,  16:  710,  25: 1080, 35: 1470,
  50:  2050, 70:  2830, 95: 3750, 120: 4730,
  150: 5820, 185: 7100, 240: 9200, 300: 11500,
  400: 14800, 500: 18500, 630: 23200
};

const PRICE_LV_3C_ARMOURED_AL_XLPE = {
  16:  280,  25: 430,  35: 590,  50:  820,
  70:  1130, 95: 1490, 120: 1880, 150: 2300,
  185: 2800, 240: 3620, 300: 4500, 400: 5800,
  500: 7250, 630: 9100
};

// MV 11 kV grade, single-core, copper XLPE armoured (₹/m)
const PRICE_MV_11KV_1C_CU_XLPE = {
  50:  950,  70:  1200, 95:  1550, 120: 1900,
  150: 2300, 185: 2850, 240: 3650, 300: 4550,
  400: 5850, 500: 7350, 630: 9250
};

// MV 33 kV grade — roughly 1.4× the 11 kV price for same size
const PRICE_MV_33KV_1C_CU_XLPE = Object.fromEntries(
  Object.entries(PRICE_MV_11KV_1C_CU_XLPE).map(([k, v]) => [k, Math.round(v * 1.40)])
);

// HV 66 kV / 132 kV — indicative only, call for quote
const PRICE_HV = {
  '66kV_240':  22000, '66kV_300':  27000, '66kV_400':  34000,
  '66kV_500':  42000, '66kV_630':  53000,
  '132kV_240': 38000, '132kV_300': 47000, '132kV_400': 60000,
  '132kV_500': 75000, '132kV_630': 94000
};

// ─────────────────────────────────────────────────────────────────────────────
// 9. CABLE MANUFACTURER REFERENCES
// ─────────────────────────────────────────────────────────────────────────────
const MANUFACTURERS = [
  {
    name: 'Polycab India Ltd',
    website: 'https://www.polycab.com',
    speciality: 'LV, MV cables; largest Indian cable manufacturer',
    range: 'LV (up to 1.1 kV), MV (up to 33 kV)'
  },
  {
    name: 'KEI Industries Ltd',
    website: 'https://www.kei-ind.com',
    speciality: 'LV, MV, HV cables; EHV up to 400 kV',
    range: 'LV, MV (up to 33 kV), HV (up to 220 kV)'
  },
  {
    name: 'Havells India Ltd',
    website: 'https://www.havells.com',
    speciality: 'LV wiring cables and industrial cables',
    range: 'LV (up to 1.1 kV)'
  },
  {
    name: 'Finolex Cables Ltd',
    website: 'https://www.finolex.com',
    speciality: 'LV and MV power cables',
    range: 'LV (up to 1.1 kV), MV (up to 33 kV)'
  },
  {
    name: 'Universal Cables Ltd',
    website: 'https://www.universalcables.com',
    speciality: 'LV, MV, HV cables up to 132 kV',
    range: 'LV, MV, HV (up to 132 kV)'
  },
  {
    name: 'Sterlite Power',
    website: 'https://www.sterlitepower.com',
    speciality: 'EHV cables and transmission conductors',
    range: 'HV and EHV (66 kV–400 kV)'
  },
  {
    name: 'RR Kabel',
    website: 'https://www.rrkabel.com',
    speciality: 'LV and MV power cables',
    range: 'LV (up to 1.1 kV), MV (up to 33 kV)'
  },
  {
    name: 'Nexans India',
    website: 'https://www.nexans.com',
    speciality: 'MV, HV specialty cables',
    range: 'MV and HV cables'
  }
];

// ─────────────────────────────────────────────────────────────────────────────
// 10. HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Get temperature correction factor (Ca)
 * @param {number} tempC   - ambient temperature in °C
 * @param {string} insType - 'PVC' or 'XLPE'
 * @returns {number} Ca
 */
function getCa(tempC, insType) {
  const table = insType === 'XLPE' ? CA_XLPE : CA_PVC;
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  if (tempC <= keys[0]) return table[keys[0]];
  if (tempC >= keys[keys.length - 1]) return table[keys[keys.length - 1]];
  // Linear interpolation between two nearest values
  for (let i = 0; i < keys.length - 1; i++) {
    if (tempC >= keys[i] && tempC <= keys[i + 1]) {
      const t0 = keys[i], t1 = keys[i + 1];
      const f0 = table[t0], f1 = table[t1];
      return +(f0 + (f1 - f0) * (tempC - t0) / (t1 - t0)).toFixed(4);
    }
  }
  return 1.00;
}

/**
 * Get grouping correction factor (Cg)
 * @param {number} n - number of circuits/cables in group
 * @returns {number} Cg
 */
function getCg(n) {
  for (const row of CG_TABLE) {
    if (n >= row.min && n <= row.max) return row.factor;
  }
  return 0.38; // conservative for >20
}

/**
 * Get conductor resistance (Ω/km)
 * @param {number} sizeMm2    - conductor cross-section mm²
 * @param {string} material   - 'CU' or 'AL'
 * @param {string} insulation - 'PVC' or 'XLPE'
 * @returns {number} R in Ω/km
 */
function getResistance(sizeMm2, material, insulation) {
  const table = material === 'AL'
    ? (insulation === 'XLPE' ? R_AL_90 : R_AL_70)
    : (insulation === 'XLPE' ? R_CU_90 : R_CU_70);
  return table[sizeMm2] || null;
}

/**
 * Get cable current rating from table
 * @param {number} sizeMm2    - conductor cross-section mm²
 * @param {string} material   - 'CU' or 'AL'
 * @param {string} insulation - 'PVC' or 'XLPE'
 * @param {string} method     - 'A','B','C','D','E','F'
 * @returns {number|null} Iz in amperes
 */
function getTabRating(sizeMm2, material, insulation, method) {
  let table;
  if (material === 'CU' && insulation === 'PVC')  table = RATING_PVC_CU;
  if (material === 'CU' && insulation === 'XLPE') table = RATING_XLPE_CU;
  if (material === 'AL' && insulation === 'PVC')  table = RATING_PVC_AL;
  if (material === 'AL' && insulation === 'XLPE') table = RATING_XLPE_AL;
  if (!table || !table[sizeMm2]) return null;
  return table[sizeMm2][method] || null;
}

/**
 * Get LV cable price (INR/m)
 * @param {number} sizeMm2    - mm²
 * @param {string} material   - 'CU' or 'AL'
 * @param {string} insulation - 'PVC' or 'XLPE'
 * @returns {number|null}
 */
function getLvPrice(sizeMm2, material, insulation) {
  if (material === 'CU' && insulation === 'PVC')
    return PRICE_LV_3C_ARMOURED_CU_PVC[sizeMm2] || null;
  if (material === 'CU' && insulation === 'XLPE')
    return PRICE_LV_3C_ARMOURED_CU_XLPE[sizeMm2] || null;
  if (material === 'AL')
    return PRICE_LV_3C_ARMOURED_AL_XLPE[sizeMm2] || null;
  return null;
}

/**
 * Get MV cable price (INR/m, per phase — single core)
 * @param {number} sizeMm2   - mm²
 * @param {string} voltage   - e.g. '11', '33'
 * @returns {number|null}
 */
function getMvPrice(sizeMm2, voltage) {
  const kv = parseFloat(voltage);
  if (kv <= 11) return PRICE_MV_11KV_1C_CU_XLPE[sizeMm2] || null;
  return PRICE_MV_33KV_1C_CU_XLPE[sizeMm2] || null;
}

