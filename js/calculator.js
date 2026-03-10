/**
 * calculator.js
 * Cable Size Calculator — Calculation Engine & UI Logic
 *
 * IEC Standards applied:
 *   IEC 60364-5-52:2009  — Current-carrying capacity and selection of wiring systems
 *   IEC 60364-5-54:2011  — Earthing arrangements and protective conductors
 *   IEC 60364-4-43:2008  — Protection against overcurrent
 *   IEC 60502-1:2004     — LV cables (≤1 kV)
 *   IEC 60502-2:2014     — MV cables (>1 kV – 30 kV)
 *   IEC 60840:2020       — HV cables (>30 kV – ≤150 kV)
 */

'use strict';

// ─── UI Helpers ──────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);

function showTab(tabId) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  $(tabId).classList.add('active');
  document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── Voltage level toggling ───────────────────────────────────────────────────
function onVoltageClassChange() {
  const vc = $('voltageClass').value;
  $('lvOptions').classList.toggle('hidden', vc !== 'LV');
  $('mvHvOptions').classList.toggle('hidden', vc === 'LV');
  $('hvOptions').classList.toggle('hidden', vc !== 'HV');
  $('instMethodGroup').classList.toggle('hidden', vc !== 'LV');
  $('instMethodMvGroup').classList.toggle('hidden', vc !== 'MV' && vc !== 'HV');
  updateVoltageHint();
}

function updateVoltageHint() {
  const vc = $('voltageClass').value;
  const hints = {
    LV: 'LV systems: 110 V / 230 V (1-ph), 400 V / 415 V / 690 V (3-ph)',
    MV: 'MV systems: 3.3 kV / 6.6 kV / 11 kV / 22 kV / 33 kV',
    HV: 'HV systems: 66 kV / 110 kV / 132 kV / 145 kV'
  };
  $('voltageHint').textContent = hints[vc] || '';
}

// ─── Load type — show/hide efficiency field ───────────────────────────────────
function onLoadTypeChange() {
  const lt = $('loadType').value;
  $('motorFields').classList.toggle('hidden', lt !== 'MOTOR');
  $('powerInputRow').classList.toggle('hidden', lt === 'CAPACITOR');
  $('capacitorRow').classList.toggle('hidden', lt !== 'CAPACITOR');
}

// ─── Input toggle: kW vs Amps ─────────────────────────────────────────────────
function onInputModeChange() {
  const mode = $('inputMode').value;
  $('kwInputRow').classList.toggle('hidden', mode !== 'POWER');
  $('ampInputRow').classList.toggle('hidden', mode !== 'CURRENT');
}

// ─── SC fields toggle ─────────────────────────────────────────────────────────
function onScCheckChange() {
  const show = $('doScCheck').checked;
  $('scInputFields').classList.toggle('hidden', !show);
}

// ─── Main Calculate function ──────────────────────────────────────────────────
function calculate() {
  clearResults();
  const errors = validateInputs();
  if (errors.length) {
    showError(errors.join('<br>'));
    return;
  }

  const inputs = gatherInputs();

  try {
    let result;
    if (inputs.voltageClass === 'LV') {
      result = calculateLV(inputs);
    } else if (inputs.voltageClass === 'MV') {
      result = calculateMV(inputs);
    } else {
      result = calculateHV(inputs);
    }
    displayResults(result, inputs);
  } catch (err) {
    showError('Calculation error: ' + err.message);
  }
}

// ─── Gather all form inputs ───────────────────────────────────────────────────
function gatherInputs() {
  const vc = $('voltageClass').value;
  const inp = {
    voltageClass:   vc,
    systemType:     $('systemType').value,
    frequency:      parseFloat($('frequency').value),
    loadType:       $('loadType').value,
    inputMode:      $('inputMode').value,
    powerFactor:    parseFloat($('powerFactor').value),
    cableLength:    parseFloat($('cableLength').value),
    maxVdPct:       parseFloat($('maxVdPct').value),
    doScCheck:      $('doScCheck').checked,
    material:       $('conductorMaterial').value,
    insulation:     $('insulationType').value,
  };

  if (vc === 'LV') {
    inp.voltage    = parseFloat($('systemVoltageLV').value);
    inp.instMethod = $('installMethod').value;
    inp.ambTemp    = parseFloat($('ambientTemp').value);
    inp.groupCount = parseInt($('groupCount').value, 10);
  } else {
    inp.voltage    = parseFloat($('systemVoltageMV').value);
    inp.instMethod = $('installMethodMV').value;
    inp.ambTemp    = 30; inp.groupCount = 1;
  }
  if (vc === 'HV') {
    inp.voltage    = parseFloat($('systemVoltageHV').value);
  }

  if (inp.inputMode === 'POWER') {
    inp.loadKw = parseFloat($('loadKw').value);
  } else {
    inp.loadAmps = parseFloat($('loadAmps').value);
  }

  if (inp.loadType === 'MOTOR') {
    inp.motorEff     = parseFloat($('motorEff').value) / 100;
    inp.startingMode = $('startingMode').value;
  }
  if (inp.loadType === 'CAPACITOR') {
    inp.capacitorKvar = parseFloat($('capacitorKvar').value);
  }
  if (inp.doScCheck) {
    inp.scCurrentKA = parseFloat($('scCurrentKA').value);
    inp.faultTimeS  = parseFloat($('faultTimeS').value);
  }
  return inp;
}

// ─── Validate inputs ──────────────────────────────────────────────────────────
function validateInputs() {
  const e = [];
  const pf = parseFloat($('powerFactor').value);
  if (isNaN(pf) || pf <= 0 || pf > 1) e.push('Power factor must be between 0.01 and 1.00.');

  const inputMode = $('inputMode').value;
  if (inputMode === 'POWER') {
    const kw = parseFloat($('loadKw').value);
    if (isNaN(kw) || kw <= 0) e.push('Load power (kW) must be greater than 0.');
  } else {
    const a = parseFloat($('loadAmps').value);
    if (isNaN(a) || a <= 0) e.push('Load current (A) must be greater than 0.');
  }

  const len = parseFloat($('cableLength').value);
  if (isNaN(len) || len <= 0) e.push('Cable length must be greater than 0.');

  const vd = parseFloat($('maxVdPct').value);
  if (isNaN(vd) || vd <= 0 || vd > 20) e.push('Max voltage drop must be between 0.1% and 20%.');

  if ($('doScCheck').checked) {
    const sc = parseFloat($('scCurrentKA').value);
    if (isNaN(sc) || sc <= 0) e.push('Short-circuit current must be greater than 0.');
    const ft = parseFloat($('faultTimeS').value);
    if (isNaN(ft) || ft <= 0 || ft > 5) e.push('Fault clearance time must be between 0.01 s and 5 s.');
  }
  return e;
}

// ─────────────────────────────────────────────────────────────────────────────
// LV CABLE CALCULATION (IEC 60364-5-52)
// ─────────────────────────────────────────────────────────────────────────────
function calculateLV(inp) {
  const report = [];

  // Step 1: Design current Ib
  const Ib = calcDesignCurrent(inp);
  report.push({ step: 1, label: 'Design Current (I\u1d47)', value: `${Ib.toFixed(2)} A`,
    formula: designCurrentFormula(inp),
    note: 'Ib is the actual current under full load conditions. (IEC 60364-5-52 Cl. 8.1)'
  });

  // Step 2: Correction factors
  const Ca = getCa(inp.ambTemp, inp.insulation);
  const Cg = getCg(inp.groupCount);
  const totalCorr = Ca * Cg;
  report.push({ step: 2, label: 'Correction Factors', value: `Ca = ${Ca.toFixed(3)}, Cg = ${Cg.toFixed(3)}, Total = ${totalCorr.toFixed(3)}`,
    formula: `Ca (temperature, ${inp.ambTemp} °C) = ${Ca.toFixed(3)}\nCg (grouping, ${inp.groupCount} circuits) = ${Cg.toFixed(3)}`,
    note: 'Correction factors per IEC 60364-5-52 Tables B.52.14 and B.52.17.'
  });

  // Step 3: Required tabulated current
  const It = Ib / totalCorr;
  report.push({ step: 3, label: 'Required Tabulated Current (I\u209C)', value: `${It.toFixed(2)} A`,
    formula: `It = Ib / (Ca × Cg) = ${Ib.toFixed(2)} / ${totalCorr.toFixed(3)} = ${It.toFixed(2)} A`,
    note: 'The minimum tabulated current rating the selected cable must have.'
  });

  // Step 4: Select cable from table
  const sizes = LV_SIZES;
  let selectedSize = null;
  let selectedIz = null;
  const m = inp.instMethod.charAt(0); // A, B, C, D, E, F

  for (const sz of sizes) {
    const iz = getTabRating(sz, inp.material, inp.insulation, m);
    if (iz !== null && iz >= It) {
      selectedSize = sz;
      selectedIz = iz;
      break;
    }
  }

  if (!selectedSize) {
    throw new Error('No standard cable size found for these parameters. Consider parallel cables or a different installation method.');
  }

  report.push({ step: 4, label: 'Selected Cable Size', value: `${selectedSize} mm²`,
    formula: `From IEC 60364-5-52 Table B.52 (Method ${inp.instMethod}, ${inp.material}/${inp.insulation}):\nIz = ${selectedIz} A ≥ It = ${It.toFixed(2)} A  ✔`,
    note: 'Smallest standard size whose tabulated rating equals or exceeds the required value.'
  });

  // Step 5: Actual derated rating
  const IzDerated = selectedIz * totalCorr;
  report.push({ step: 5, label: 'Derated Current Rating', value: `${IzDerated.toFixed(2)} A`,
    formula: `Iz_actual = Iz × Ca × Cg = ${selectedIz} × ${totalCorr.toFixed(3)} = ${IzDerated.toFixed(2)} A`,
    note: 'The effective current capacity after applying all correction factors.'
  });

  // Step 6: Voltage drop
  const { vdVolts, vdPct, vdPass } = calcVoltageDrop(inp, selectedSize, Ib);
  report.push({ step: 6, label: 'Voltage Drop', value: `${vdVolts.toFixed(2)} V  (${vdPct.toFixed(2)}%)`,
    formula: voltageDropFormula(inp, selectedSize, Ib, vdVolts, vdPct),
    note: `Limit = ${inp.maxVdPct}%. ${vdPass ? '✔ Within limit.' : '✘ Exceeds limit — size increased below.'}`
  });

  // Increase size if voltage drop fails
  let vdUpSize = null;
  if (!vdPass) {
    for (const sz of sizes) {
      if (sz <= selectedSize) continue;
      const { vdPct: vp2 } = calcVoltageDrop(inp, sz, Ib);
      if (vp2 <= inp.maxVdPct) {
        vdUpSize = sz;
        break;
      }
    }
    if (vdUpSize) {
      const { vdVolts: v2, vdPct: vp2 } = calcVoltageDrop(inp, vdUpSize, Ib);
      const newIz = getTabRating(vdUpSize, inp.material, inp.insulation, m);
      const newIzDerated = newIz * totalCorr;
      report.push({ step: '6a', label: 'Upsize for Voltage Drop', value: `${vdUpSize} mm²`,
        formula: `Increased cable size to ${vdUpSize} mm² — VD = ${v2.toFixed(2)} V (${vp2.toFixed(2)}%)  ✔`,
        note: 'Cable size increased to satisfy the voltage drop requirement.'
      });
      selectedSize = vdUpSize;
      selectedIz   = newIz;
    }
  }

  // Step 7: Short-circuit check
  let scResult = null;
  if (inp.doScCheck) {
    scResult = calcScWithstand(inp, selectedSize);
    report.push({ step: 7, label: 'Short-Circuit Withstand', value: `Min. ${scResult.minSizeMm2.toFixed(1)} mm² required`,
      formula: scResult.formula,
      note: `k = ${scResult.k} A·s\u00BD/mm² (IEC 60364-4-43). ${scResult.pass ? '✔ Selected size is adequate.' : '✘ Selected size is insufficient — see note.'}`
    });
    if (!scResult.pass) {
      // find minimum size
      for (const sz of sizes) {
        if (sz >= scResult.minSizeMm2) {
          if (sz > selectedSize) {
            selectedSize = sz;
            selectedIz   = getTabRating(sz, inp.material, inp.insulation, m);
          }
          break;
        }
      }
    }
  }

  // Final Voltage drop with final selected size
  const finalVd = calcVoltageDrop(inp, selectedSize, Ib);
  const finalIz  = getTabRating(selectedSize, inp.material, inp.insulation, m);
  const finalDerated = finalIz * totalCorr;

  // Price
  const pricePerM = getLvPrice(selectedSize, inp.material, inp.insulation);
  const totalPrice = pricePerM ? pricePerM * inp.cableLength : null;
  const priceNote  = '3C armoured cable (indicative Polycab/KEI catalogue rate). Get current quote from dealer.';

  return {
    type: 'LV',
    Ib, Ca, Cg, It,
    selectedSize,
    selectedIz: finalIz,
    deratedIz: finalDerated,
    vdVolts: finalVd.vdVolts,
    vdPct: finalVd.vdPct,
    vdPass: finalVd.vdPct <= inp.maxVdPct,
    scResult,
    pricePerM, totalPrice, priceNote,
    report,
    instMethodLabel: installMethodLabel(inp.instMethod)
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// MV CABLE CALCULATION (IEC 60502-2)
// ─────────────────────────────────────────────────────────────────────────────
function calculateMV(inp) {
  const report = [];

  // Step 1: Design current
  const Ib = calcDesignCurrent(inp);
  report.push({ step: 1, label: 'Design Current (I\u1d47)', value: `${Ib.toFixed(2)} A`,
    formula: designCurrentFormula(inp),
    note: 'Full-load line current at the specified voltage.'
  });

  // Step 2: Installation correction (temperature, MV — IEC 60502-2 Annex B)
  const Ca = getCa(inp.ambTemp || 30, inp.insulation);
  const It = Ib / Ca;
  report.push({ step: 2, label: 'Required Tabulated Rating (I\u209C)', value: `${It.toFixed(2)} A`,
    formula: `It = Ib / Ca = ${Ib.toFixed(2)} / ${Ca.toFixed(3)} = ${It.toFixed(2)} A`,
    note: 'Grouping correction is not applied for MV cables (each feeder is typically individually run).'
  });

  // Step 3: Select from MV table
  const m = inp.instMethod; // 'air_trefoil' / 'air_flat' / 'buried'
  let selectedSize = null, selectedIz = null;
  for (const sz of MV_SIZES) {
    const iz = MV_RATING[sz] ? MV_RATING[sz][m] : null;
    if (iz && iz >= It) { selectedSize = sz; selectedIz = iz; break; }
  }

  if (!selectedSize) {
    throw new Error('Load exceeds the rating of the largest standard MV cable. Consider parallel cables.');
  }

  report.push({ step: 3, label: 'Selected Cable Size', value: `${selectedSize} mm²`,
    formula: `From IEC 60502-2 reference table (${mvInstLabel(m)}):\nIz = ${selectedIz} A ≥ It = ${It.toFixed(2)} A  ✔`,
    note: 'Single-core XLPE copper cable. For 3-phase system, three single-core cables are required.'
  });

  // Step 4: Voltage drop (simplified, uses resistance only for MV)
  const vdResult = calcVoltageDrop(inp, selectedSize, Ib);
  report.push({ step: 4, label: 'Voltage Drop', value: `${vdResult.vdVolts.toFixed(2)} V  (${vdResult.vdPct.toFixed(2)}%)`,
    formula: voltageDropFormula(inp, selectedSize, Ib, vdResult.vdVolts, vdResult.vdPct),
    note: `Limit = ${inp.maxVdPct}%.  ${vdResult.vdPass ? '✔' : '✘ — Consider increasing cable size.'}`
  });

  // Step 5: Insulation level
  const kvStr = String(Math.round(inp.voltage / 1000));
  const ins = MV_INSULATION[kvStr] || { uo_u: 'See IEC 60502-2', u0: '—' };
  report.push({ step: 5, label: 'Insulation Level (U\u2080/U)', value: ins.uo_u,
    formula: `System voltage = ${inp.voltage / 1000} kV → Uo/U = ${ins.uo_u}`,
    note: 'Per IEC 60502-2 Table 1. Category A: solidly or low-impedance earthed system.'
  });

  // Step 6: Short-circuit
  let scResult = null;
  if (inp.doScCheck) {
    scResult = calcScWithstand(inp, selectedSize);
    report.push({ step: 6, label: 'Short-Circuit Withstand', value: `Min. ${scResult.minSizeMm2.toFixed(1)} mm² required`,
      formula: scResult.formula,
      note: `k = ${scResult.k} A·s\u00BD/mm² (IEC 60364-4-43). ${scResult.pass ? '✔' : '✘ Increase cable size.'}`
    });
  }

  // Price (3 single-core cables)
  const pricePerMEach = getMvPrice(selectedSize, String(Math.round(inp.voltage / 1000)));
  const pricePerM3ph  = pricePerMEach ? pricePerMEach * 3 : null;
  const totalPrice    = pricePerM3ph ? pricePerM3ph * inp.cableLength : null;
  const priceNote = '3 × single-core armoured (indicative rate). Confirm with manufacturer.';

  return {
    type: 'MV',
    Ib, Ca, Cg: 1, It,
    selectedSize,
    selectedIz,
    deratedIz: selectedIz * Ca,
    vdVolts: vdResult.vdVolts,
    vdPct: vdResult.vdPct,
    vdPass: vdResult.vdPass,
    scResult,
    insLevel: ins.uo_u,
    pricePerM: pricePerMEach,
    pricePerM3ph,
    totalPrice, priceNote,
    report,
    instMethodLabel: mvInstLabel(m)
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// HV CABLE CALCULATION (IEC 60840 — guidance)
// ─────────────────────────────────────────────────────────────────────────────
function calculateHV(inp) {
  const report = [];

  const Ib = calcDesignCurrent(inp);
  report.push({ step: 1, label: 'Design Current (I\u1d47)', value: `${Ib.toFixed(2)} A`,
    formula: designCurrentFormula(inp),
    note: 'Full-load current for HV system.'
  });

  const Ca   = getCa(inp.ambTemp || 30, inp.insulation);
  const It   = Ib / Ca;
  const m    = inp.instMethod || 'air_trefoil';

  // Use MV_RATING as HV single-core XLPE ratings are comparable for sizing purposes
  let selectedSize = null, selectedIz = null;
  for (const sz of MV_SIZES) {
    const iz = MV_RATING[sz] ? MV_RATING[sz][m] : null;
    if (iz && iz >= It) { selectedSize = sz; selectedIz = iz; break; }
  }

  if (!selectedSize) {
    throw new Error('Load exceeds the rating of standard HV cables. Use multiple parallel cables or consult manufacturer.');
  }

  report.push({ step: 2, label: 'Selected Cable Size (indicative)', value: `${selectedSize} mm²`,
    formula: `Iz_table = ${selectedIz} A ≥ It = ${It.toFixed(2)} A  ✔`,
    note: 'HV cable ratings from IEC 60840 Annex A. Exact ratings depend on burial depth, screen bonding and soil thermal resistivity. Verify with manufacturer.'
  });

  const vd = calcVoltageDrop(inp, selectedSize, Ib);
  report.push({ step: 3, label: 'Voltage Drop', value: `${vd.vdVolts.toFixed(2)} V  (${vd.vdPct.toFixed(2)}%)`,
    formula: voltageDropFormula(inp, selectedSize, Ib, vd.vdVolts, vd.vdPct),
    note: 'Verify with manufacturer data for actual R and X values.'
  });

  const kvStr = String(Math.round(inp.voltage / 1000));
  const ins   = MV_INSULATION[kvStr] || { uo_u: 'Consult IEC 60840', u0: '—' };
  report.push({ step: 4, label: 'Insulation Level (U\u2080/U)', value: ins.uo_u,
    formula: `System voltage = ${inp.voltage / 1000} kV → Uo/U = ${ins.uo_u}`,
    note: 'Per IEC 60840. HV cables require detailed insulation co-ordination study.'
  });

  const priceNote = 'HV cable pricing is project-specific. Contact KEI Industries, Universal Cables, or Nexans for a quotation.';
  return {
    type: 'HV',
    Ib, Ca, Cg: 1, It,
    selectedSize,
    selectedIz,
    deratedIz: selectedIz * Ca,
    vdVolts: vd.vdVolts,
    vdPct: vd.vdPct,
    vdPass: vd.vdPass,
    scResult: null,
    insLevel: ins.uo_u,
    pricePerM: null, totalPrice: null,
    priceNote,
    report,
    instMethodLabel: mvInstLabel(m)
  };
}

// ─── Design Current ───────────────────────────────────────────────────────────
function calcDesignCurrent(inp) {
  if (inp.inputMode === 'CURRENT') return inp.loadAmps;

  const V    = inp.voltage;
  const pf   = inp.powerFactor;
  const kw   = inp.loadKw;
  const eff  = (inp.loadType === 'MOTOR') ? inp.motorEff : 1.0;
  const kvar = inp.capacitorKvar || 0;

  if (inp.loadType === 'CAPACITOR') {
    // Capacitor bank — current is purely reactive
    return inp.systemType === '3P'
      ? (kvar * 1000) / (Math.sqrt(3) * V)
      : (kvar * 1000) / V;
  }

  const P = kw * 1000 / eff; // shaft power → electrical input
  return inp.systemType === '3P'
    ? P / (Math.sqrt(3) * V * pf)
    : P / (V * pf);
}

function designCurrentFormula(inp) {
  if (inp.inputMode === 'CURRENT') return `User-entered current: ${inp.loadAmps} A`;
  const eff = (inp.loadType === 'MOTOR') ? inp.motorEff : 1.0;
  const phase = inp.systemType === '3P';
  if (phase) {
    return `I\u1d47 = P / (√3 × V × pf × η)\n= ${inp.loadKw} × 1000 / (1.732 × ${inp.voltage} × ${inp.powerFactor} × ${eff.toFixed(3)})`;
  }
  return `I\u1d47 = P / (V × pf × η)\n= ${inp.loadKw} × 1000 / (${inp.voltage} × ${inp.powerFactor} × ${eff.toFixed(3)})`;
}

// ─── Voltage Drop ─────────────────────────────────────────────────────────────
function calcVoltageDrop(inp, sizeMm2, Ib) {
  const R = getResistance(sizeMm2, inp.material, inp.insulation);
  let X;
  if (inp.voltageClass === 'LV') {
    X = X_LV[sizeMm2] || 0.08;
  } else {
    X = X_MV[sizeMm2] || 0.09;
  }

  if (!R) return { vdVolts: 0, vdPct: 0, vdPass: true };

  const pf   = inp.powerFactor;
  const sinP = Math.sqrt(1 - pf * pf);
  const L    = inp.cableLength / 1000; // km

  let vdV;
  if (inp.systemType === '3P') {
    vdV = Math.sqrt(3) * Ib * L * (R * pf + X * sinP);
  } else {
    vdV = 2 * Ib * L * (R * pf + X * sinP);
  }

  const vdPct  = (vdV / inp.voltage) * 100;
  const vdPass = vdPct <= inp.maxVdPct;
  return { vdVolts: vdV, vdPct, vdPass };
}

function voltageDropFormula(inp, sz, Ib, vdV, vdPct) {
  const R = getResistance(sz, inp.material, inp.insulation);
  const X = inp.voltageClass === 'LV' ? (X_LV[sz] || 0.08) : (X_MV[sz] || 0.09);
  const pf = inp.powerFactor;
  const sinP = Math.sqrt(1 - pf * pf).toFixed(4);
  const L = inp.cableLength / 1000;
  if (inp.systemType === '3P') {
    return `ΔV = √3 × Ib × L × (R·cosφ + X·sinφ)\n= 1.732 × ${Ib.toFixed(2)} × ${L.toFixed(3)} × (${R}×${pf} + ${X}×${sinP})\n= ${vdV.toFixed(2)} V  (${vdPct.toFixed(2)}%)`;
  }
  return `ΔV = 2 × Ib × L × (R·cosφ + X·sinφ)\n= 2 × ${Ib.toFixed(2)} × ${L.toFixed(3)} × (${R}×${pf} + ${X}×${sinP})\n= ${vdV.toFixed(2)} V  (${vdPct.toFixed(2)}%)`;
}

// ─── Short-Circuit Withstand ──────────────────────────────────────────────────
function calcScWithstand(inp, selectedSize) {
  const key   = inp.material + '_' + inp.insulation;
  const k     = SC_K[key] || SC_K['CU_XLPE'];
  const IscA  = inp.scCurrentKA * 1000;
  const t     = inp.faultTimeS;
  const Smin  = (IscA * Math.sqrt(t)) / k;
  const pass  = selectedSize >= Smin;
  const formula = `S_min = (I_sc × √t) / k\n= (${IscA} × √${t}) / ${k}\n= ${Smin.toFixed(1)} mm²`;
  return { k, Smin, minSizeMm2: Smin, pass, formula };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function installMethodLabel(m) {
  const labels = {
    A: 'Method A — In conduit in thermally insulating wall',
    B: 'Method B — In conduit on wall / in masonry',
    C: 'Method C — Clipped direct to wall / cable tray',
    D: 'Method D — Underground (duct or direct buried)',
    E: 'Method E — Multi-core cable in free air',
    F: 'Method F — Single-core cables, flat touching, in free air'
  };
  return labels[m] || m;
}

function mvInstLabel(m) {
  const labels = {
    air_trefoil: 'In air — trefoil formation',
    air_flat:    'In air — flat (touching) formation',
    buried:      'Direct buried / in duct underground'
  };
  return labels[m] || m;
}

// ─── Display Results ──────────────────────────────────────────────────────────
function displayResults(res, inp) {
  const panel = $('resultsPanel');
  panel.classList.remove('hidden');
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Summary cards
  const summary = $('resultsSummary');
  const cableName = `${res.selectedSize} mm² ${inp.material} / ${inp.insulation}`;
  const cores = inp.systemType === '3P' ? (res.type === 'LV' ? '3-core' : '3 × 1-core') : '2-core';

  summary.innerHTML = `
    <div class="res-card res-card--primary">
      <div class="res-card__icon">⚡</div>
      <div class="res-card__label">Recommended Cable</div>
      <div class="res-card__value">${res.selectedSize} mm²</div>
      <div class="res-card__sub">${inp.material === 'CU' ? 'Copper' : 'Aluminium'} / ${res.type === 'LV' ? inp.insulation + ' / Armoured' : 'XLPE / SWA'}<br>${cores}</div>
    </div>
    <div class="res-card">
      <div class="res-card__icon">🔌</div>
      <div class="res-card__label">Current Rating (derated)</div>
      <div class="res-card__value">${res.deratedIz.toFixed(1)} A</div>
      <div class="res-card__sub">Tabulated Iz = ${res.selectedIz} A</div>
    </div>
    <div class="res-card ${res.vdPass ? '' : 'res-card--warn'}">
      <div class="res-card__icon">${res.vdPass ? '✅' : '⚠️'}</div>
      <div class="res-card__label">Voltage Drop</div>
      <div class="res-card__value">${res.vdPct.toFixed(2)}%</div>
      <div class="res-card__sub">${res.vdVolts.toFixed(2)} V  (limit: ${inp.maxVdPct}%)</div>
    </div>
    ${res.pricePerM ? `
    <div class="res-card res-card--price">
      <div class="res-card__icon">💰</div>
      <div class="res-card__label">Estimated Price</div>
      <div class="res-card__value">₹ ${fmt(res.totalPrice || 0)}</div>
      <div class="res-card__sub">₹ ${fmt(res.pricePerM)}/m${res.type === 'MV' ? ' × 3 cables' : ''}<br>for ${inp.cableLength} m run</div>
    </div>` : `
    <div class="res-card res-card--price">
      <div class="res-card__icon">💬</div>
      <div class="res-card__label">Pricing</div>
      <div class="res-card__value" style="font-size:1rem">Contact Manufacturer</div>
      <div class="res-card__sub">${res.priceNote}</div>
    </div>`}
  `;

  // Calculation report table
  const tbody = $('reportBody');
  tbody.innerHTML = res.report.map(r => `
    <tr>
      <td class="step-no">Step ${r.step}</td>
      <td><strong>${r.label}</strong></td>
      <td class="value-cell">${r.value}</td>
      <td class="formula-cell"><pre>${r.formula || ''}</pre></td>
      <td class="note-cell"><small>${r.note}</small></td>
    </tr>
  `).join('');

  // Cable specification
  $('cableSpec').innerHTML = buildCableSpec(res, inp, cores);

  // Price guidance
  $('priceGuide').innerHTML = buildPriceGuide(res, inp);
}

function buildCableSpec(res, inp, cores) {
  const rows = [
    ['Conductor Material',    inp.material === 'CU' ? 'Copper (Cu) — IEC 60228 Class 2' : 'Aluminium (Al) — IEC 60228 Class 2'],
    ['Conductor Cross-Section', `${res.selectedSize} mm²`],
    ['Insulation Type',       res.type === 'LV' ? `${inp.insulation} (${inp.insulation === 'XLPE' ? '90 °C max' : '70 °C max'})` : 'XLPE (90 °C max)'],
    ['Voltage Grade',         res.type === 'LV' ? '0.6/1 kV (1.1 kV) — IEC 60502-1' :
                              res.type === 'MV' ? `${res.insLevel} — IEC 60502-2` : `${res.insLevel} — IEC 60840`],
    ['Number of Cores',       cores],
    ['Armour',                'Galvanised Steel Wire / Strip Armour (SWA/GSWA)'],
    ['Outer Sheath',          'PVC / HDPE'],
    ['Installation Method',   res.instMethodLabel],
    ['Current Rating (Iz)',   `${res.selectedIz} A (tabulated, 30 °C ambient)`],
    ['Derated Rating',        `${res.deratedIz.toFixed(1)} A (after temp & grouping correction)`],
    ['Voltage Drop',          `${res.vdVolts.toFixed(2)} V  (${res.vdPct.toFixed(2)}%)`],
  ];
  if (res.insLevel) rows.push(['Insulation Level', res.insLevel]);

  return `<table class="spec-table">
    <colgroup><col style="width:40%"><col></colgroup>
    <tbody>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody>
  </table>`;
}

function buildPriceGuide(res, inp) {
  let html = `<div class="price-note"><strong>⚠ Pricing Disclaimer:</strong> All prices are indicative market rates (INR, 2024–25). Actual prices depend on manufacturer, quantity, project location and market conditions. Always obtain current quotations from authorised dealers.</div>`;

  if (res.type === 'LV' && res.pricePerM) {
    html += `
      <table class="spec-table">
        <tr><th>Cable Size</th><td>${res.selectedSize} mm²</td></tr>
        <tr><th>Type</th><td>${inp.material === 'CU' ? 'Copper' : 'Aluminium'} / ${inp.insulation} / 3-core / 1.1 kV armoured</td></tr>
        <tr><th>Unit Rate</th><td>₹ ${fmt(res.pricePerM)} per metre</td></tr>
        <tr><th>Cable Length</th><td>${inp.cableLength} m</td></tr>
        <tr><th>Cable Supply Cost</th><td><strong>₹ ${fmt(res.totalPrice)}</strong></td></tr>
        <tr><th>Approx. Installation Add-on</th><td>₹ ${fmt(Math.round(res.totalPrice * 0.2))} (20% of supply cost)</td></tr>
        <tr><th>Approx. Total Installed Cost</th><td><strong>₹ ${fmt(Math.round(res.totalPrice * 1.2))}</strong></td></tr>
      </table>
      <p style="font-size:0.85rem;color:#555;margin-top:8px">Source: Polycab India, KEI Industries, Havells catalogue (indicative). 
      For bulk orders contact manufacturers directly.</p>`;
  } else if (res.type === 'MV' && res.pricePerM) {
    html += `
      <table class="spec-table">
        <tr><th>Cable Size</th><td>${res.selectedSize} mm² single-core</td></tr>
        <tr><th>Voltage Grade</th><td>${res.insLevel}</td></tr>
        <tr><th>Unit Rate (per cable)</th><td>₹ ${fmt(res.pricePerM)} per metre</td></tr>
        <tr><th>Cables Required</th><td>3 (3-phase circuit)</td></tr>
        <tr><th>Total Rate (3 cables)</th><td>₹ ${fmt(res.pricePerM3ph)} per metre</td></tr>
        <tr><th>Cable Length</th><td>${inp.cableLength} m</td></tr>
        <tr><th>Cable Supply Cost</th><td><strong>₹ ${fmt(res.totalPrice)}</strong></td></tr>
        <tr><th>Approx. Total Installed Cost</th><td><strong>₹ ${fmt(Math.round(res.totalPrice * 1.25))}</strong></td></tr>
      </table>`;
  } else {
    html += `<p>${res.priceNote}</p>`;
  }

  // Manufacturer table
  html += `<h4 style="margin-top:20px">Recommended Manufacturers</h4>
    <div class="mfr-grid">
    ${MANUFACTURERS.slice(0, 6).map(m => `
      <div class="mfr-card">
        <strong>${m.name}</strong>
        <span class="mfr-range">${m.range}</span>
        <span class="mfr-spec">${m.speciality}</span>
      </div>
    `).join('')}
    </div>`;
  return html;
}

// ─── Utilities ────────────────────────────────────────────────────────────────
function fmt(n) {
  if (!n) return '—';
  return Math.round(n).toLocaleString('en-IN');
}

function clearResults() {
  $('resultsPanel').classList.add('hidden');
  $('errorPanel').classList.add('hidden');
  $('resultsSummary').innerHTML = '';
  $('reportBody').innerHTML = '';
  $('cableSpec').innerHTML = '';
  $('priceGuide').innerHTML = '';
}

function showError(msg) {
  const ep = $('errorPanel');
  ep.innerHTML = `<strong>⚠ Input Error</strong><br>${msg}`;
  ep.classList.remove('hidden');
  ep.scrollIntoView({ behavior: 'smooth' });
}

// ─── Print / Export Report ────────────────────────────────────────────────────
function printReport() {
  window.print();
}

// ─── On DOM ready ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Navigation
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => showTab(btn.dataset.tab));
  });

  // Form change listeners
  $('voltageClass').addEventListener('change', onVoltageClassChange);
  $('loadType').addEventListener('change', onLoadTypeChange);
  $('inputMode').addEventListener('change', onInputModeChange);
  $('doScCheck').addEventListener('change', onScCheckChange);

  // Calculate
  $('btnCalculate').addEventListener('click', calculate);
  $('btnPrint').addEventListener('click', printReport);

  // Initialise UI state
  onVoltageClassChange();
  onLoadTypeChange();
  onInputModeChange();
  onScCheckChange();
});

