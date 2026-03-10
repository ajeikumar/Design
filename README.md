# CableSizer Pro — IEC Standard Cable Size Calculator

A free, browser-based cable size calculator for industrial electrical engineers and designers.
Supports **LV (230 V – 1 kV)**, **MV (3.3 kV – 33 kV)** and **HV (66 kV – 132 kV)** systems
following IEC 60364-5-52, IEC 60502 and IEC 60840.

## 🌐 Live Site

**https://ajeikumar.github.io/Design/**

## Features

- **IEC-compliant calculations** — Ib → derating → table lookup → voltage drop → SC withstand
- **LV / MV / HV** voltage classes with appropriate standard tables
- **6 installation methods** (A–F per IEC 60364-5-52)
- **Conductor materials**: Copper & Aluminium
- **Insulation types**: PVC (70 °C) and XLPE (90 °C)
- **Load types**: Motor, General, Transformer, Lighting, HVAC, Capacitor Bank
- **Voltage drop check** with automatic cable upsize
- **Short-circuit withstand** verification (optional)
- **Indicative INR pricing** from Polycab, KEI, Havells, Finolex
- **Printable report** with step-by-step formulas and IEC clause references
- **Cable Catalogue** tab with full price tables
- **Documentation** tab with methodology and IEC references

## Files

| File | Description |
|------|-------------|
| `index.html` | 4-tab SPA: Calculator · Documentation · Cable Catalogue · About |
| `css/style.css` | Responsive dark-blue theme; print/PDF-ready |
| `js/cable-data.js` | IEC 60364-5-52 rating tables, impedance data, correction factors, pricing |
| `js/calculator.js` | Sizing engine + DOM logic |
| `.github/workflows/pages.yml` | Auto-deploys to GitHub Pages on push to `main` |

## Calculation Flow

```
Ib (from P / V / pf / η)
  → It = Ib / (Ca × Cg)       # temp + grouping derating
  → select min Iz_table ≥ It  # IEC 60364-5-52 tables
  → check ΔV% ≤ limit         # upsize if needed
  → check S ≥ Isc·√t / k     # SC withstand (optional)
```

## Standards Applied

- IEC 60364-5-52:2009 — LV wiring systems, current-carrying capacity
- IEC 60502-1:2004 — LV power cables (≤1 kV)
- IEC 60502-2:2014 — MV power cables (>1 kV to 30 kV)
- IEC 60840:2020 — HV cables (>30 kV to ≤150 kV)
- IEC 60228:2004 — Conductor resistance
- IEC 60364-4-43:2008 — Short-circuit k-values