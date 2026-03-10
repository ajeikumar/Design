# CableSizer Pro — IEC Standard Cable Size Calculator

A free, browser-based cable size calculator for industrial electrical engineers and designers.
Supports **LV (230 V – 1 kV)**, **MV (3.3 kV – 33 kV)** and **HV (66 kV – 132 kV)** systems
following IEC 60364-5-52, IEC 60502 and IEC 60840.

## Features

- **IEC-compliant calculation** — design current, temperature & grouping derating, voltage drop, short-circuit withstand
- **All common voltage levels** — 230 V single-phase to 132 kV HV, including industrial 3-phase LV and MV
- **Full documentation** — step-by-step calculation report with formulas and standard references
- **Price estimates** — indicative INR pricing from Polycab, KEI, Havells, Finolex catalogues
- **Manufacturer guide** — links and details for leading Indian and international cable manufacturers
- **Print / PDF report** — browser print to PDF for full project documentation

## Usage

Open `index.html` in any modern web browser — no server or build step required.

## Standards Applied

| Standard | Scope |
|---|---|
| IEC 60364-5-52:2009 | Current ratings, installation methods, derating factors |
| IEC 60364-4-43:2008 | Short-circuit withstand, overcurrent protection |
| IEC 60228:2004 | Conductor resistance values |
| IEC 60502-1:2004 | LV cable construction |
| IEC 60502-2:2014 | MV cable construction and ratings |
| IEC 60840:2020 | HV cable construction (>30 kV – ≤150 kV) |
| IEC 60287-1:2023 | Cable current rating calculations |

## File Structure

```
index.html          Main application page
css/style.css       Responsive UI styles
js/cable-data.js    IEC rating tables, resistance/reactance data, pricing
js/calculator.js    Calculation engine and UI logic
```

## Disclaimer

Results are indicative and should be verified by a qualified electrical engineer.
Prices are indicative market rates (INR, 2024–25) and subject to change.
Always obtain current quotations from authorised dealers before procurement.