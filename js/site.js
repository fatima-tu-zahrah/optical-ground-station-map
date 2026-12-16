// Static website sections: station directory and satellite cards.
{
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  const rows = document.getElementById("stationRows");
  window.STATIONS.forEach(s => {
    const tr = el("tr");
    const name = el("td"); name.append(el("b", null, s.name));
    tr.append(name, el("td", null, s.place), el("td", null, s.operator), el("td", null, s.role),
      el("td", "num", s.altM.toLocaleString("en") + " m"));
    const heads = ["Station", "Location", "Operator", "Use", "Altitude"];
    [...tr.children].forEach((td, i) => (td.dataset.l = heads[i]));
    rows.append(tr);
  });

  const cards = document.getElementById("satCards");
  window.SATELLITES.forEach(s => {
    const c = el("article", "card");
    c.style.borderTopColor = s.color;
    c.append(el("h3", null, s.name), el("p", null, s.terminal));
    const orbit = s.fallback.type === "geo"
      ? `Geostationary, ${Math.abs(s.fallback.lonDeg)}° ${s.fallback.lonDeg < 0 ? "W" : "E"}`
      : `Low Earth orbit, ~${s.fallback.altKm} km, ${s.fallback.incDeg}° inclination`;
    c.append(el("p", "meta", orbit), el("p", "meta", "NORAD " + s.norad));
    cards.append(c);
  });
}
