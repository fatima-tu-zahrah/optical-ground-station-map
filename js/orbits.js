// Orbit + geometry helpers. Exposes window.Orbits.
(function () {
  const RE = 6378.137;                 // WGS84 equatorial radius, km
  const F = 1 / 298.257223563;
  const E2 = F * (2 - F);
  const MU = 398600.4418;              // km^3/s^2
  const GEO_R = 42164.0;               // km
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const CACHE_HOURS = 6;
  const FALLBACK_EPOCH = Date.UTC(2026, 0, 1);

  function julian(date) { return date.getTime() / 86400000 + 2440587.5; }

  // Greenwich mean sidereal time, radians
  function gmst(date) {
    if (window.satellite) return satellite.gstime(date);
    const d = julian(date) - 2451545.0;
    let g = (280.46061837 + 360.98564736629 * d) % 360;
    return (g < 0 ? g + 360 : g) * D2R;
  }

  function stationEcf(st) {
    const phi = st.lat * D2R, lam = st.lon * D2R, h = (st.altM || 0) / 1000;
    const N = RE / Math.sqrt(1 - E2 * Math.sin(phi) ** 2);
    return {
      x: (N + h) * Math.cos(phi) * Math.cos(lam),
      y: (N + h) * Math.cos(phi) * Math.sin(lam),
      z: (N * (1 - E2) + h) * Math.sin(phi)
    };
  }

  // Elevation (deg) of a satellite (ECF, km) seen from a station
  function elevation(st, sat) {
    const s = st._ecf || (st._ecf = stationEcf(st));
    const dx = sat.x - s.x, dy = sat.y - s.y, dz = sat.z - s.z;
    const phi = st.lat * D2R, lam = st.lon * D2R;
    const ux = Math.cos(phi) * Math.cos(lam), uy = Math.cos(phi) * Math.sin(lam), uz = Math.sin(phi);
    const r = Math.hypot(dx, dy, dz);
    return Math.asin((dx * ux + dy * uy + dz * uz) / r) * R2D;
  }

  function subPoint(p) {
    return { lon: Math.atan2(p.y, p.x) * R2D, lat: Math.atan2(p.z, Math.hypot(p.x, p.y)) * R2D, r: Math.hypot(p.x, p.y, p.z) };
  }

  // Earth-central angle (deg) of the region that sees the satellite above maskDeg
  function footprintRadius(rKm, maskDeg) {
    const e = maskDeg * D2R;
    return (Math.acos((RE / rKm) * Math.cos(e)) - e) * R2D;
  }

  function fallbackEcf(fb, date) {
    if (fb.type === "geo") {
      const l = fb.lonDeg * D2R;
      return { x: GEO_R * Math.cos(l), y: GEO_R * Math.sin(l), z: 0 };
    }
    const r = RE + fb.altKm;
    const n = Math.sqrt(MU / r ** 3);                     // rad/s
    const u = fb.phaseDeg * D2R + n * (date - FALLBACK_EPOCH) / 1000;
    const i = fb.incDeg * D2R, O = fb.raanDeg * D2R;
    const xi = r * (Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(i));
    const yi = r * (Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(i));
    const zi = r * Math.sin(u) * Math.sin(i);
    const g = gmst(date);
    return { x: xi * Math.cos(g) + yi * Math.sin(g), y: -xi * Math.sin(g) + yi * Math.cos(g), z: zi };
  }

  // Position of a satellite record in ECF km
  function satEcf(sat, date) {
    if (sat.satrec && window.satellite) {
      const pv = satellite.propagate(sat.satrec, date);
      if (pv && pv.position) return satellite.eciToEcf(pv.position, gmst(date));
    }
    return sat.fallback ? fallbackEcf(sat.fallback, date) : null;
  }

  // Subsolar point (deg), low-precision solar position
  function subSolar(date) {
    const n = julian(date) - 2451545.0;
    const L = (280.46 + 0.9856474 * n) * D2R;
    const g = (357.528 + 0.9856003 * n) * D2R;
    const lam = L + (1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D2R;
    const eps = (23.439 - 0.0000004 * n) * D2R;
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    let lon = (ra - gmst(date)) * R2D;
    lon = ((lon + 540) % 360) - 180;
    return { lat: dec * R2D, lon };
  }

  // Live TLE from CelesTrak, cached in localStorage
  async function fetchTle(norad) {
    const key = "ogs-tle-" + norad;
    try {
      const c = JSON.parse(localStorage.getItem(key) || "null");
      if (c && Date.now() - c.t < CACHE_HOURS * 3600e3) return c.tle;
    } catch (e) { /* storage unavailable */ }
    const url = `https://celestrak.org/NORAD/elements/gp.php?CATNR=${encodeURIComponent(norad)}&FORMAT=TLE`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const lines = (await res.text()).trim().split(/\r?\n/).map(s => s.trim());
    if (lines.length < 3 || !lines[1].startsWith("1 ") || !lines[2].startsWith("2 ")) throw new Error("No TLE for " + norad);
    const tle = { name: lines[0], l1: lines[1], l2: lines[2] };
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), tle })); } catch (e) { /* ignore */ }
    return tle;
  }

  window.Orbits = { satEcf, elevation, subPoint, footprintRadius, subSolar, fetchTle, RE };
})();
