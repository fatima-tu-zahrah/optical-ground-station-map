// Cloud cover per station. Exposes window.Clouds.
// Modes: "live" (Open-Meteo hourly cloud_cover), "sim" (smooth synthetic), "clear".
(function () {
  let live = null;        // { [stationId]: { times: [ms], cover: [0..1] } }
  let fetchedAt = null;

  async function loadLive(stations) {
    const lat = stations.map(s => s.lat.toFixed(3)).join(",");
    const lon = stations.map(s => s.lon.toFixed(3)).join(",");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&hourly=cloud_cover&past_days=1&forecast_days=3&timezone=GMT`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Open-Meteo HTTP " + res.status);
    let data = await res.json();
    if (!Array.isArray(data)) data = [data];
    live = {};
    stations.forEach((s, i) => {
      const h = data[i] && data[i].hourly;
      if (!h) return;
      live[s.id] = {
        times: h.time.map(t => Date.parse(t + "Z")),
        cover: h.cloud_cover.map(v => (v == null ? null : v / 100))
      };
    });
    fetchedAt = new Date();
    return live;
  }

  function hash(str) {
    let h = 2166136261;
    for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return (h >>> 0) / 4294967296;
  }

  // Smooth, deterministic pseudo-weather around each station's rough mean
  function simulated(st, t) {
    const hrs = t / 3600e3, p = hash(st.id) * 100;
    const wave = 0.55 * Math.sin(hrs / 7 + p) + 0.30 * Math.sin(hrs / 19 + p * 1.7) + 0.15 * Math.sin(hrs / 53 + p * 2.3);
    return Math.min(1, Math.max(0, st.cloudMean + 0.45 * wave));
  }

  function liveAt(st, t) {
    const d = live && live[st.id];
    if (!d || !d.times.length) return null;
    let lo = 0, hi = d.times.length - 1;
    if (t <= d.times[0]) return d.cover[0];
    if (t >= d.times[hi]) return d.cover[hi];
    while (hi - lo > 1) { const m = (lo + hi) >> 1; (d.times[m] <= t ? lo = m : hi = m); }
    const a = d.cover[lo], b = d.cover[hi];
    if (a == null || b == null) return a ?? b;
    const f = (t - d.times[lo]) / (d.times[hi] - d.times[lo]);
    return a + (b - a) * f;
  }

  function coverAt(st, t, mode) {
    if (mode === "clear") return 0;
    if (mode === "live") { const v = liveAt(st, t); if (v != null) return v; }
    return simulated(st, t);
  }

  window.Clouds = { loadLive, coverAt, hasLive: () => !!live, fetchedAt: () => fetchedAt };
})();
