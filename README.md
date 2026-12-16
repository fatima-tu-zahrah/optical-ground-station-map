# Optical Ground Station Network Map

This website shows real optical ground stations on a world map. It finds every satellite that can link two stations at the same time and gives each link a score based on the cloud cover at both stations.

**Live website:** https://fatima-tu-zahrah.github.io/optical-ground-station-map/

![Website home section](docs/images/hero.png)

## Purpose

Laser (optical) links between satellites and the ground can carry much more data than radio links. However, light does not pass through clouds. A link through a satellite between two stations works only when the sky is clear at both stations. This website shows where and when such links are possible.

![How a dual link is scored](docs/images/overview.svg)

## Features

- A world map with zoom, pan and station details.
- 14 real optical ground stations, including ESA Tenerife, NASA OCTL, LCRD OGS-2 (Haleakalā), Palomar, DLR, NICT Tokyo, Matera, MéO, Mount Stromlo, Helmos, Skinakas, TeraNet, Graz and Zimmerwald.
- Satellites with laser terminals: NASA LCRD, ESA EDRS-A and EDRS-C, Alphasat, the ISS, and Sentinel-2A and 2B. Other satellites can be added by NORAD number.
- Detection of every satellite that is above the minimum elevation at two stations at once (a dual link).
- A clear-sky score for each link, based on the cloud forecast.
- A timeline from 12 hours in the past to 48 hours ahead.
- Satellite coverage areas, ground tracks and the night side of the Earth.
- Works on computers and phones.

## Screenshots

**Figure 1.** The network map. Lines join each station to the satellite it can see. Green means a clear link is likely, amber means partly cloudy, and red means clouds will probably block the link.

![Network map](docs/images/map.png)

**Figure 2.** One selected link. Tenerife and Caussols both see the EDRS-A laser relay.

![One selected link](docs/images/europe-link.png)

**Figure 3.** The method section of the website.

![How a link is scored](docs/images/how-it-works.png)

**Figure 4.** The station directory.

![Station directory](docs/images/stations.png)

**Figure 5.** The map on a phone.

<img src="docs/images/mobile.png" alt="Map on a phone" width="320">

The screenshots use the built-in offline data. The live website uses current orbits and cloud forecasts.

## Method

1. **Satellite position.** The position of each satellite is calculated from its latest orbital elements (TLE) with the SGP4 model.
2. **Elevation check.** A station can use a satellite only if the satellite is above the minimum elevation (15° by default).
3. **Dual link.** If one satellite is above this limit at two stations at the same time, the two stations can be linked through it.
4. **Cloud score.** The chance of a clear link is:

   ```
   P(clear link) = (1 - cloud cover at A) x (1 - cloud cover at B)
   ```

## Data sources

| Data | Source | If the source cannot be reached |
|---|---|---|
| Orbits | [CelesTrak](https://celestrak.org) TLEs, calculated with [satellite.js](https://github.com/shashwatak/satellite-js) | Approximate built-in orbits |
| Clouds | [Open-Meteo](https://open-meteo.com) hourly cloud-cover forecast | Simulated weather |
| Map | Natural Earth through [world-atlas](https://github.com/topojson/world-atlas), drawn with [D3.js](https://d3js.org) | Included in the project |

## Technology

HTML, CSS and JavaScript only. No framework, no build step and no API keys. The website is hosted on GitHub Pages.

## How to run locally

```bash
git clone https://github.com/fatima-tu-zahrah/optical-ground-station-map.git
cd optical-ground-station-map
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Files

| File | Purpose |
|---|---|
| `index.html` | The website |
| `css/style.css` | Styles |
| `js/app.js` | Map, link detection, controls and timeline |
| `js/orbits.js` | Orbits, elevation angles, coverage areas, Sun position |
| `js/clouds.js` | Cloud forecast and simulated weather |
| `js/site.js` | Station table and satellite cards |
| `data/stations.js` | Ground station list |
| `data/satellites.js` | Satellite list |
| `data/world-110m.js` | Country outlines |
| `vendor/` | D3, TopoJSON and satellite.js libraries |

To add a station or satellite, add one entry to `data/stations.js` or `data/satellites.js`.

## Limitations

- Station positions are approximate (about 1 km).
- The cloud score is simplified. Real availability also depends on cloud type, turbulence, daylight and the equipment.
- A dual link means both stations can see the satellite. It does not mean the satellite can serve both stations at the same time.

## License

MIT License. Map data from Natural Earth (public domain). Weather data from Open-Meteo (CC BY 4.0).

## Author

Fatima Tu Zahra, Electrical Engineering undergraduate, Namal University.
