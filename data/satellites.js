// Satellites with optical (laser) terminals.
// norad: NORAD catalogue number, used to fetch a live TLE from CelesTrak.
// fallback: an approximate orbit used when live TLEs can't be fetched
//   GEO  -> fixed sub-satellite longitude
//   LEO  -> circular orbit (altitude, inclination); RAAN/phase are arbitrary,
//           so LEO positions in fallback mode are illustrative only.
window.SATELLITES = [
  { norad: 49817, name: "STPSat-6 (LCRD)", terminal: "NASA LCRD relay", color: "#ff5a36",
    fallback: { type: "geo", lonDeg: -111.8 } },
  { norad: 41310, name: "Eutelsat 9B (EDRS-A)", terminal: "ESA EDRS laser relay", color: "#ffb000",
    fallback: { type: "geo", lonDeg: 9.0 } },
  { norad: 44475, name: "EDRS-C", terminal: "ESA EDRS laser relay", color: "#ffd84a",
    fallback: { type: "geo", lonDeg: 31.0 } },
  { norad: 39215, name: "Alphasat", terminal: "TDP-1 laser terminal", color: "#f78fb3",
    fallback: { type: "geo", lonDeg: 25.0 } },
  { norad: 25544, name: "ISS", terminal: "Hosted optical terminals", color: "#5ad1ff",
    fallback: { type: "circ", altKm: 420, incDeg: 51.64, raanDeg: 40, phaseDeg: 0 } },
  { norad: 40697, name: "Sentinel-2A", terminal: "Laser terminal (EDRS user)", color: "#7cf29a",
    fallback: { type: "circ", altKm: 786, incDeg: 98.57, raanDeg: 120, phaseDeg: 0 } },
  { norad: 42063, name: "Sentinel-2B", terminal: "Laser terminal (EDRS user)", color: "#b0f27c",
    fallback: { type: "circ", altKm: 786, incDeg: 98.57, raanDeg: 120, phaseDeg: 180 } }
];
