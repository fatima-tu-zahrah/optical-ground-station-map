// Optical Ground Station Network Map — main app
{
  const $ = id => document.getElementById(id);
  const stations = window.STATIONS;
  const sats = window.SATELLITES.map(s => ({ ...s, source: "approx" }));
  const svg = d3.select("#map");
  const root = svg.append("g");
  const L = {};
  ["base", "night", "foot", "track", "legs", "st", "sat", "lbl"].forEach(k => (L[k] = root.append("g")));

  const state = {
    base: roundTo5(Date.now()), offsetMin: 0, mask: 15, minP: 0, cloudMode: "live",
    showFoot: true, showNight: true, showLabels: true,
    selStation: null, selLink: null, k: 1, playing: null
  };
  const statusMsg = { orbits: "Orbits: approximate built-in positions (fetching live TLEs…)", clouds: "Clouds: fetching live forecast…" };

  const projection = d3.geoNaturalEarth1();
  const path = d3.geoPath(projection);
  const colorFor = d3.scaleLinear().domain([0, 0.45, 0.9]).range(["#ff4d6d", "#ffc23d", "#9dff5a"]).clamp(true);
  const world = topojson.feature(WORLD_110M, WORLD_110M.objects.countries);

  function roundTo5(t) { return Math.round(t / 300e3) * 300e3; }
  function now() { return new Date(state.base + state.offsetMin * 60e3); }
  const pct = p => Math.round(p * 100) + "%";

  // ---------- base map ----------
  function layout() {
    const { width, height } = svg.node().getBoundingClientRect();
    if (!width || !height) return;
    projection.fitExtent([[8, 8], [width - 8, height - 8]], { type: "Sphere" });
    L.base.selectAll("*").remove();
    L.base.append("path").attr("class", "sphere").attr("d", path({ type: "Sphere" }));
    L.base.append("path").attr("class", "grat").attr("d", path(d3.geoGraticule10()));
    L.base.append("path").attr("class", "land").attr("d", path(world));
    render();
  }

  svg.call(d3.zoom().scaleExtent([1, 10]).on("zoom", e => {
    root.attr("transform", e.transform);
    state.k = e.transform.k;
    render();
  }));
  new ResizeObserver(layout).observe(svg.node());

  // ---------- model ----------
  function compute(date) {
    const t = date.getTime();
    const cloud = {};
    stations.forEach(s => (cloud[s.id] = Clouds.coverAt(s, t, state.cloudMode)));
    const satPos = [], links = [];
    for (const sat of sats) {
      const ecf = Orbits.satEcf(sat, date);
      if (!ecf) continue;
      const sp = Orbits.subPoint(ecf);
      const vis = [];
      for (const st of stations) {
        const el = Orbits.elevation(st, ecf);
        if (el >= state.mask) vis.push({ st, el });
      }
      satPos.push({ sat, sp, vis });
      for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
        const a = vis[i], b = vis[j];
        const p = (1 - cloud[a.st.id]) * (1 - cloud[b.st.id]);
        if (p + 1e-9 >= state.minP) links.push({ key: `${sat.norad}|${a.st.id}|${b.st.id}`, sat, sp, a, b, p });
      }
    }
    links.sort((x, y) => y.p - x.p);
    return { cloud, satPos, links };
  }

  function linkActive(l) {
    if (state.selLink) return l.key === state.selLink;
    if (state.selStation) return l.a.st.id === state.selStation || l.b.st.id === state.selStation;
    return null;
  }

  // ---------- draw ----------
  let model = null;
  function render() {
    if (!projection.scale()) return;
    const date = now();
    model = compute(date);
    const { cloud, satPos, links } = model;
    const k = state.k;

    // night side
    L.night.selectAll("*").remove();
    if (state.showNight) {
      const sun = Orbits.subSolar(date);
      const night = d3.geoCircle().center([sun.lon + 180, -sun.lat]).radius(90)();
      L.night.append("path").attr("class", "night").attr("d", path(night));
    }

    // footprints
    L.foot.selectAll("*").remove();
    if (state.showFoot) satPos.forEach(({ sat, sp }) => {
      const r = Orbits.footprintRadius(sp.r, state.mask);
      if (!(r > 0)) return;
      L.foot.append("path").attr("class", "foot").attr("fill", sat.color).attr("stroke", sat.color)
        .attr("d", path(d3.geoCircle().center([sp.lon, sp.lat]).radius(r)()));
    });

    // ground tracks for non-GEO satellites (±50 min)
    L.track.selectAll("*").remove();
    satPos.forEach(({ sat, sp }) => {
      if (sp.r > 30000) return;
      const pts = [];
      for (let m = -50; m <= 50; m += 2) {
        const e = Orbits.satEcf(sat, new Date(date.getTime() + m * 60e3));
        if (e) { const s = Orbits.subPoint(e); pts.push([s.lon, s.lat]); }
      }
      L.track.append("path").attr("class", "track").attr("stroke", sat.color)
        .attr("d", path({ type: "LineString", coordinates: pts }));
    });

    // legs: station -> sub-satellite point, one per (sat, station) in a shown link
    const legs = new Map();
    links.forEach(l => [l.a, l.b].forEach(v => {
      const key = l.sat.norad + "|" + v.st.id;
      const act = linkActive(l);
      const prev = legs.get(key);
      legs.set(key, { l, v, act: (prev && prev.act) || act });
    }));
    const anySel = !!(state.selLink || state.selStation);
    L.legs.selectAll("*").remove();
    [...legs.values()].sort((x, y) => (x.act ? 1 : 0) - (y.act ? 1 : 0)).forEach(({ l, v, act }) => {
      L.legs.append("path")
        .attr("class", "leg" + (anySel ? (act ? " hi" : " lo") : ""))
        .attr("stroke", colorFor(1 - cloud[v.st.id]))
        .attr("d", path({ type: "LineString", coordinates: [[v.st.lon, v.st.lat], [l.sp.lon, l.sp.lat]] }));
    });

    // stations
    const stSel = L.st.selectAll("g.st").data(stations, d => d.id);
    const stEnter = stSel.enter().append("g").attr("class", "st");
    stEnter.append("circle")
      .on("click", (e, d) => { state.selStation = state.selStation === d.id ? null : d.id; state.selLink = null; render(); })
      .on("mousemove", (e, d) => showTip(e, stationTip(d)))
      .on("mouseleave", hideTip);
    stSel.merge(stEnter)
      .classed("sel", d => d.id === state.selStation)
      .attr("transform", d => "translate(" + projection([d.lon, d.lat]) + ")")
      .select("circle").attr("r", 5.5 / k)
      .attr("fill", d => d3.interpolateRgb("#ffffff", "#5b6b8c")(cloud[d.id]));

    // satellites
    L.sat.selectAll("*").remove();
    satPos.forEach(({ sat, sp }) => {
      const [x, y] = projection([sp.lon, sp.lat]);
      const g = L.sat.append("g").attr("class", "sat").attr("transform", `translate(${x},${y})`);
      g.append("circle").attr("r", 6 / k).attr("fill", sat.color);
      g.append("rect").attr("x", -11 / k).attr("y", -1.5 / k).attr("width", 22 / k).attr("height", 3 / k).attr("fill", sat.color);
    });

    // labels
    L.lbl.selectAll("*").remove();
    if (state.showLabels) {
      const fs = 11 / k;
      // greedy placement so labels of nearby satellites (e.g. GEO relays) don't overlap
      const placed = [];
      satPos.map(({ sat, sp }) => ({ sat, xy: projection([sp.lon, sp.lat]) }))
        .sort((p, q) => p.xy[0] - q.xy[0])
        .forEach(({ sat, xy: [x, y] }) => {
          const w = sat.name.length * 6.4 / k, h = 13 / k;
          let ly = y - 8 / k;
          while (placed.some(b => x + 9 / k < b.x + b.w && b.x < x + 9 / k + w && Math.abs(b.y - ly) < h)) ly -= h;
          placed.push({ x: x + 9 / k, y: ly, w });
          L.lbl.append("text").attr("class", "lbl satl").attr("x", x + 9 / k).attr("y", ly)
            .attr("font-size", fs).attr("fill", sat.color).text(sat.name);
        });
      if (k >= 2 || stations.length < 10) stations.forEach(s => {
        const [x, y] = projection([s.lon, s.lat]);
        L.lbl.append("text").attr("class", "lbl").attr("x", x + 8 / k).attr("y", y + 4 / k).attr("font-size", fs).text(s.name);
      });
    }

    renderPanel();
  }

  // ---------- tooltip ----------
  function stationTip(d) {
    const c = model.cloud[d.id];
    const seen = model.satPos.map(p => ({ p, v: p.vis.find(v => v.st.id === d.id) })).filter(x => x.v);
    const lines = [[d.name, "b"], [d.place], [d.operator + " · " + d.role], ["Cloud cover " + pct(c)]];
    lines.push([seen.length ? "Sees: " + seen.map(x => `${x.p.sat.name} (${Math.round(x.v.el)}°)`).join(", ") : "No satellites above the mask"]);
    return lines;
  }
  function showTip(e, lines) {
    const tip = $("tip");
    tip.replaceChildren(...lines.map(([t, tag]) => { const el = document.createElement(tag || "div"); el.textContent = t; if (tag) el.style.display = "block"; return el; }));
    const box = tip.parentElement.getBoundingClientRect();
    tip.hidden = false;
    const x = Math.min(e.clientX - box.left + 14, box.width - tip.offsetWidth - 8);
    tip.style.left = x + "px";
    tip.style.top = (e.clientY - box.top + 14) + "px";
  }
  function hideTip() { $("tip").hidden = true; }

  // ---------- panel ----------
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function renderPanel() {
    const { links, cloud, satPos } = model;
    const date = now();
    const off = state.offsetMin;
    $("timeLabel").textContent = date.toUTCString().slice(0, 22) + " UTC" + (off ? ` (${off > 0 ? "+" : "−"}${fmtOff(Math.abs(off))})` : "");

    const best = links[0];
    const clearSt = stations.filter(s => cloud[s.id] < 0.3).length;
    const sum = $("summary");
    sum.replaceChildren(el("b", null, String(links.length)),
      document.createTextNode(`dual links · ${clearSt}/${stations.length} stations mostly clear`));
    if (best) sum.append(el("div", null, `Best: ${short(best.a.st)} ↔ ${short(best.b.st)} via ${best.sat.name}, ${pct(best.p)} clear`));

    const ol = $("links");
    ol.replaceChildren();
    if (!links.length) ol.append(el("li", "empty", "No satellite sees two stations above this elevation right now."));
    links.slice(0, 60).forEach(l => {
      const li = el("li", l.key === state.selLink ? "on" : "");
      li.tabIndex = 0;
      li.append(el("span", "pair", `${short(l.a.st)} ↔ ${short(l.b.st)}`));
      const p = el("span", "pct", pct(l.p)); p.style.color = colorFor(l.p); li.append(p);
      li.append(el("span", "via", `via ${l.sat.name} · elev ${Math.round(l.a.el)}° / ${Math.round(l.b.el)}° · clouds ${pct(cloud[l.a.st.id])} / ${pct(cloud[l.b.st.id])}`));
      const bar = el("span", "bar"), fill = el("i"); fill.style.width = pct(l.p); fill.style.background = colorFor(l.p); bar.append(fill); li.append(bar);
      const pick = () => { state.selLink = state.selLink === l.key ? null : l.key; state.selStation = null; render(); };
      li.addEventListener("click", pick);
      li.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      ol.append(li);
    });
    if (links.length > 60) ol.append(el("li", "empty", `+ ${links.length - 60} more — raise the clear-sky filter to narrow the list.`));

    const ul = $("sats");
    ul.replaceChildren();
    satPos.forEach(({ sat, sp, vis }) => {
      const li = el("li"); const dot = el("i"); dot.style.background = sat.color;
      const txt = el("span", null, sat.name + " ");
      txt.append(el("small", null, `${sat.terminal} · ${sp.r > 30000 ? "GEO" : Math.round(sp.r - Orbits.RE) + " km"} · sees ${vis.length} · ${sat.source === "live" ? "live TLE" : "approx."}`));
      li.append(dot, txt); ul.append(li);
    });
    $("status").textContent = statusMsg.orbits + " · " + statusMsg.clouds;
  }
  const short = s => s.short || s.name;
  const fmtOff = m => (m >= 60 ? Math.floor(m / 60) + " h " : "") + (m % 60 ? (m % 60) + " min" : "").trim();

  // ---------- controls ----------
  const bind = (id, ev, fn) => $(id).addEventListener(ev, fn);
  bind("mask", "input", e => { state.mask = +e.target.value; $("maskVal").textContent = state.mask + "°"; render(); });
  bind("minp", "input", e => { state.minP = e.target.value / 100; $("minpVal").textContent = e.target.value + "%"; render(); });
  bind("cloudMode", "change", e => { state.cloudMode = e.target.value; render(); });
  bind("showFoot", "change", e => { state.showFoot = e.target.checked; render(); });
  bind("showNight", "change", e => { state.showNight = e.target.checked; render(); });
  bind("showLabels", "change", e => { state.showLabels = e.target.checked; render(); });
  bind("time", "input", e => { state.offsetMin = +e.target.value; render(); });
  bind("now", "click", () => { state.base = roundTo5(Date.now()); state.offsetMin = 0; $("time").value = 0; render(); });
  bind("play", "click", () => {
    if (state.playing) { clearInterval(state.playing); state.playing = null; $("play").textContent = "▶"; $("play").ariaLabel = "Play"; return; }
    $("play").textContent = "❚❚"; $("play").ariaLabel = "Pause";
    state.playing = setInterval(() => {
      const r = $("time"); let v = +r.value + 5; if (v > +r.max) v = +r.min;
      r.value = v; state.offsetMin = v; render();
    }, 90);
  });
  svg.on("click", e => { if (e.target.tagName !== "circle") { state.selStation = null; state.selLink = null; render(); } });

  const palette = ["#c792ea", "#82aaff", "#ff9e64", "#2ac3de", "#e0af68", "#f7768e"];
  bind("addSat", "submit", async e => {
    e.preventDefault();
    const id = $("norad").value.trim();
    if (!/^\d{1,9}$/.test(id)) return;
    if (sats.some(s => String(s.norad) === id)) { $("norad").value = ""; return; }
    try {
      const tle = await Orbits.fetchTle(id);
      sats.push({ norad: +id, name: tle.name, terminal: "Added by you", color: palette[sats.length % palette.length],
        satrec: satellite.twoline2satrec(tle.l1, tle.l2), source: "live" });
      $("norad").value = "";
      render();
    } catch (err) {
      statusMsg.orbits = `Couldn't fetch NORAD ${id} (${err.message}).`;
      render();
    }
  });

  // ---------- live data ----------
  async function loadTles() {
    const results = await Promise.allSettled(sats.map(s => Orbits.fetchTle(s.norad)));
    let ok = 0;
    results.forEach((r, i) => {
      if (r.status === "fulfilled" && window.satellite) {
        sats[i].satrec = satellite.twoline2satrec(r.value.l1, r.value.l2);
        sats[i].tleName = r.value.name;
        sats[i].source = "live";
        ok++;
      }
    });
    statusMsg.orbits = ok === sats.length ? "Orbits: live TLEs from CelesTrak"
      : ok ? `Orbits: ${ok}/${sats.length} live TLEs, rest approximate`
      : "Orbits: approximate (CelesTrak unreachable — LEO positions are illustrative)";
    render();
  }
  async function loadClouds() {
    try {
      await Clouds.loadLive(stations);
      statusMsg.clouds = "Clouds: Open-Meteo hourly forecast, fetched " + Clouds.fetchedAt().toUTCString().slice(17, 22) + " UTC";
    } catch (err) {
      statusMsg.clouds = "Clouds: live forecast unavailable, showing simulated weather";
    }
    render();
  }

  layout();
  loadTles();
  loadClouds();
}
