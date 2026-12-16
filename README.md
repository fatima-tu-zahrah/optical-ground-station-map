# 🛰️ Optical Ground Station Network Map

**An interactive world map of real optical ground stations that shows which satellites can link two stations at the same time, and how cloud cover affects each link.**

### 🌍 [**Open the live website →**](https://fatima-tu-zahrah.github.io/optical-ground-station-map/)

![Website hero and live link count](docs/images/hero.png)

---

## Why this project?

Laser (optical) satellite communication can carry far more data than radio, but it has one big weakness: **light doesn't pass through clouds.** A laser link only works if the sky is clear over the ground station, and a relay between two stations needs clear skies at *both* ends.

This website shows that trade-off. It places real optical ground stations on a world map, works out which satellites can see two of them at the same moment, and scores every possible link using the live cloud forecast at each site.

## Features

- 🗺️ **Interactive world map**: zoom, pan, and hover over a station for its details.
- 📡 **14 real optical ground stations**, including ESA Tenerife, NASA OCTL, LCRD OGS-2 (Haleakalā), Palomar, DLR, NICT Tokyo, Matera, MéO, Mount Stromlo, Helmos, Skinakas, TeraNet, Graz and Zimmerwald.
- 🛰️ **Satellites with laser terminals**: NASA LCRD, ESA EDRS-A and EDRS-C, Alphasat, the ISS, and Sentinel-2A/2B. You can add any other satellite by its NORAD ID.
- 🔗 **Dual-link detection**: finds every satellite that is above the minimum elevation at two stations at once.
- ☁️ **Cloud-weighted scoring**: each link is coloured by its chance of a clear sky at both ends.
- ⏱️ **Timeline** from 12 hours ago to 48 hours ahead, with play and pause.
- 🌗 Satellite footprints, ground tracks, and the night side of the Earth.
- 📱 Works on desktop and mobile.

## Screenshots

### The network map
Coloured lines join each ground station to the satellite it can see. Green means a clear link is likely, amber means partly cloudy, and red means clouds will probably block it.

![World map with satellites, footprints and links](docs/images/map.png)

### Following a single link
Click a link in the list to highlight it on the map. Here, Tenerife and Caussols both see the EDRS-A laser relay over Africa.

![Zoomed map highlighting one dual link](docs/images/europe-link.png)

### How a link is scored
![The four-step scoring method](docs/images/how-it-works.png)

### Station directory
![Table of ground stations](docs/images/stations.png)

### On mobile
<img src="docs/images/mobile.png" alt="Mobile view of the map" width="320">

## How it works

1. **Satellite position**: each satellite's position is propagated from its latest TLE with the SGP4 model.
2. **Elevation check**: a station can use a satellite only if the satellite is above the minimum elevation (15° by default).
3. **Pairing**: if one satellite clears that limit at two stations at once, those stations form a *dual link*.
4. **Cloud scoring**:

   ```
   P(clear link) = (1 − cloud cover at A) × (1 − cloud cover at B)
   ```

## Data sources

| What | Source | Fallback if unreachable |
|---|---|---|
| Orbits | Live TLEs from [CelesTrak](https://celestrak.org), propagated with [satellite.js](https://github.com/shashwatak/satellite-js) | Built-in approximate orbits |
| Clouds | Hourly cloud-cover forecast from [Open-Meteo](https://open-meteo.com) | Simulated weather |
| Map | Natural Earth via [world-atlas](https://github.com/topojson/world-atlas), drawn with [D3.js](https://d3js.org) | Bundled, so it always works |

> The screenshots were taken with the offline fallback data. The live site uses real orbits and real forecasts.

## Tech stack

Plain **HTML, CSS and JavaScript**: no framework, no build step and no API keys. It uses **D3.js** for the map, **satellite.js** for SGP4 orbits, and **TopoJSON** for country shapes. It's hosted on **GitHub Pages**.

## Run it locally

```bash
git clone https://github.com/fatima-tu-zahrah/optical-ground-station-map.git
cd optical-ground-station-map
python3 -m http.server 8000
# open http://localhost:8000
```

## Project structure

```
index.html            the website: nav, map, how it works, stations, satellites, data
css/style.css         styling
js/app.js             map rendering, link finding, controls, timeline
js/orbits.js          SGP4 and fallback orbits, elevation angles, footprints, sun position
js/clouds.js          Open-Meteo loader and simulated weather
js/site.js            station table and satellite cards
data/stations.js      ground station list   ← add stations here
data/satellites.js    satellite list        ← add satellites here
data/world-110m.js    country outlines
vendor/               d3, topojson-client, satellite.js
docs/images/          screenshots for this README
```

## Limitations

- Station coordinates are approximate (about 1 km) and are meant for visualisation only.
- The cloud score is a simplified proxy. Real availability also depends on cloud type, atmospheric turbulence, daytime sky background and each terminal's link budget.
- A dual link means both stations *could* see the satellite at the same time. It doesn't mean the satellite actually supports two simultaneous ground links.

## Future ideas

- Historical cloud statistics to estimate long-term site availability
- Ground-station site-diversity analysis (picking the best backup station)
- Inter-satellite laser links between relays

## License

MIT. Map data © Natural Earth (public domain). Weather data © Open-Meteo (CC BY 4.0).

---

Made by [Fatima Tu Zahra](https://github.com/fatima-tu-zahrah)
