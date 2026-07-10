# CAL Services Explorer

A faceted, click-through dashboard for the Crêpes à Latte service catalogue. Account managers filter by category, strategic attribute, region, staffing, and inferred resource intensity, drill into any service for its attributes, pre-supply tier, crate footprint, and a direct link to the latest PSM, then assemble a set of services in the "Build Suggestions" basket to present together.

Built with Next.js (App Router). Styled to match the CAL client-facing proposal system.

## Data modes

The dashboard reads from one of two sources, controlled by the `DATA_SOURCE` environment variable. The UI is identical either way.

**Snapshot (default).** Reads the bundled `data/services.json`, a point-in-time export of the CAL Services Master sheet. No setup, no secrets, works the moment you deploy. To refresh, regenerate `data/services.json` and redeploy.

**Live.** Reads the Smartsheet CAL Services Master sheet on every request (cached up to 5 minutes). Requires a Smartsheet API token. Set:

```
DATA_SOURCE=live
SMARTSHEET_TOKEN=your-token
SMARTSHEET_SHEET_ID=5525540483059588
```

If a live fetch fails, the app falls back to the snapshot rather than showing an empty page.

## Run locally

```
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, click **Add New → Project** and import the repo. Framework preset auto-detects as Next.js; no configuration needed.
3. Deploy. It comes up in snapshot mode.
4. To switch to live data, go to the project's **Settings → Environment Variables**, add `DATA_SOURCE=live`, `SMARTSHEET_TOKEN`, and `SMARTSHEET_SHEET_ID`, then redeploy.

## The inferred resource-intensity signal

The Low / Medium / High label is derived, not a CAL price. It combines staffing (1S / 2S), pre-supply tier, and crate footprint into a rough handling-and-freight indicator. It is labeled as inferred everywhere it appears. Treat it as a directional cue, not a quote.

## Structure

```
app/
  page.js          server component, loads data
  Dashboard.js      client UI: facets, detail, basket
  api/services/     JSON endpoint (mode + services)
  globals.css       CAL brand design system
lib/
  data.js           snapshot/live data layer + Smartsheet transform
  suggest.js        pairing and add-on suggestion logic
data/
  services.json     bundled snapshot
```

## Next phase

Descriptions, photos, and fuller logistical requirements per service. The data layer already carries the fields; the detail view has room to grow.
