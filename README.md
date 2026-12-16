# Optical Ground Station Network Map

A website with an interactive world map of **real optical ground stations** (laser-communication and laser-ranging telescopes). It shows **which satellites can connect two stations at the same time**, and scores every link by the **cloud cover** at both ends.

**Live site:** https://fatima-tu-zahrah.github.io/optical-ground-station-map/ (once GitHub Pages is on — see below)

## What it does

- Plots 14 real optical ground stations (ESA Tenerife, NASA OCTL, LCRD OGS-2 Haleakalā, Palomar, DLR, NICT, Matera, MéO, Mt Stromlo, Helmos, Skinakas, TeraNet, Graz, Zimmerwald).
- Tracks satellites that carry laser terminals: LCRD (STPSat-6), EDRS-A, EDRS-C, Alphasat, the ISS, Sentinel-2A/2B. You can add any other satellite by its NORAD ID.
- Finds every **dual link**: a satellite above the minimum elevation at two stations at once.
- Scores each link: `P(clear) = (1 − cloud_A) × (1 − cloud_B)`, using the hourly forecast.
- Has a timeline from −12 h to +48 h with play/pause, plus satellite footprints, ground tracks and the night side of the Earth.

## Data sources

| What | Source | Fallback if unreachable |
|---|---|---|
| Orbits | Live TLEs from [CelesTrak](https://celestrak.org), propagated with SGP4 ([satellite.js](https://github.com/shashwatak/satellite-js)) | Built-in approximate orbits (GEO exact-ish, LEO illustrative) |
| Clouds | [Open-Meteo](https://open-meteo.com) hourly `cloud_cover` forecast | Simulated weather pattern |
| Map | Natural Earth via [world-atlas](https://github.com/topojson/world-atlas), drawn with [D3](https://d3js.org) | Bundled, always works |

The site doesn't need a build step, an API key or a server. All libraries are bundled in `vendor/`.

## Run locally

```bash
# any static server works, for example:
python3 -m http.server 8000
# then open http://localhost:8000
```
You can also open `index.html` directly in a browser.

## Publish on GitHub Pages

1. Create a new **public** repository on GitHub (for example `optical-ground-station-map`).
2. Upload these files, or push them:
   ```bash
   git init
   git add .
   git commit -m "Optical ground station network map"
   git branch -M main
   git remote add origin https://github.com/<your-username>/optical-ground-station-map.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**, set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
4. After a minute or so, the site is live at `https://<your-username>.github.io/optical-ground-station-map/`.

## Project structure

```
index.html            the website (nav, map, how it works, stations, satellites, data)
css/style.css         all styling
js/app.js             map rendering, link finding, controls, timeline
js/orbits.js          SGP4 / fallback orbits, elevation angles, footprints, sun position
js/clouds.js          Open-Meteo loader + simulated weather
js/site.js            station table and satellite cards
data/stations.js      ground station list  ← edit to add stations
data/satellites.js    satellite list       ← edit to add satellites
data/world-110m.js    country outlines
vendor/               d3, topojson-client, satellite.js
```

## Adding a station or satellite

Add an entry to `data/stations.js` (name, lat, lon, altitude, operator) or `data/satellites.js` (NORAD ID, name, colour, fallback orbit). Nothing else needs to change.

## Limitations

- Station coordinates are approximate (about 1 km) and are meant for visualisation only.
- The cloud score is a simple proxy. Real link availability also depends on cloud type, turbulence, daytime sky background and each terminal's link budget.
- A dual link here means both stations *could* see the satellite. It doesn't mean the satellite actually supports two simultaneous ground links.

## License

MIT. Map data © Natural Earth (public domain). Weather data © Open-Meteo (CC BY 4.0).
