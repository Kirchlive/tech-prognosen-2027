/* Technologie-Prognosen 2027 — renders every section from window.SITE_DATA. */
(function () {
  "use strict";
  const D = window.SITE_DATA;
  const R = D.report;
  const P1 = D.phase1;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const fmt = new Intl.NumberFormat("de-DE");
  const fmt1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const fmt2 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const compact = (n) => n >= 1e6 ? fmt1.format(n / 1e6) + " Mio." : n >= 1e3 ? fmt.format(Math.round(n / 1e3)) + " Tsd." : fmt.format(n);

  // Domain → categorical slot, fixed order (never cycled).
  const DOMAIN_VAR = { "KI": "--s1", "Robotik": "--s2", "Computing": "--s3", "Übergreifend": "--s4" };
  const domColor = (d) => css(DOMAIN_VAR[d] || "--muted");
  const domDot = (d) => `<span class="dom"><span class="dot" style="background:var(${DOMAIN_VAR[d]})"></span>${esc(R.domain_labels[d] || d)}</span>`;
  const videoById = Object.fromEntries(R.videos.map((v) => [v.id, v]));
  const refChips = (refs) => `<div class="chips">${(refs || []).map((t) => {
    const v = videoById[t];
    return `<a class="chip" href="#src-${t}" title="${esc(v ? v.channel + " – " + v.title_short : t)}">${t}</a>`;
  }).join("")}</div>`;

  /* ---------- Tooltip for HTML visualisations ---------- */
  const tip = $("#tip");
  function bindTip(el, html) {
    el.addEventListener("mouseenter", () => { tip.innerHTML = html; tip.classList.add("show"); });
    el.addEventListener("mousemove", (e) => {
      const x = Math.min(e.clientX + 14, window.innerWidth - tip.offsetWidth - 8);
      tip.style.left = x + "px"; tip.style.top = (e.clientY + 14) + "px";
    });
    el.addEventListener("mouseleave", () => tip.classList.remove("show"));
  }

  /* ---------- Hero ---------- */
  function hero() {
    const m = R.meta;
    const checks = {
      1: "Faktencheck: FT/andere Zählungen 725–740 Mrd. USD; ~760 ist das obere Ende (Statista).",
      3: "Faktencheck: keine Quelle für 17,7 % gefunden; IDC nennt ~16 % (2025) bzw. ~30 % (H1 2026).",
    };
    $("#hero").innerHTML = `
      <div class="kicker">Abschlussbericht · Deep Research</div>
      <h1>${esc(m.title)}</h1>
      <p class="lead">${esc(m.subtitle)}: was KI, Robotik, Halbleiter und Sicherheit im Jahr 2027 erwartet – destilliert aus ${m.videos_verified} verifizierten YouTube-Analysen in ${m.regions} Sprachräumen und ${m.transcripts} vollständig ausgewerteten Transkripten.</p>
      <div class="meta-row">
        <span class="pill">Stichtag 30.12.2026</span><span class="pill">Horizont: ${esc(m.horizon)}</span>
        <span class="pill">${P1.meta.channels} Fachkanäle</span><span class="pill">Transkripte ${esc(m.transcript_success)}</span>
        <span class="pill">26 Aussagen faktengeprüft</span>
      </div>
      <div class="grid g3" style="margin-top:28px">
        ${R.stats.map((s, i) => `<div class="card stat"><span class="v">${esc(s.value)}</span><span class="l">${esc(s.label)}</span>
          <div class="chips" style="margin-top:4px"><a class="chip" href="#src-${s.ref}">${s.ref}</a></div>
          ${checks[i] ? `<span class="flag">${esc(checks[i])}</span>` : ""}</div>`).join("")}
      </div>
      <h2 style="margin-top:44px">Makro-These</h2>
      <p class="thesis">${esc(R.thesis)}</p>
      <p class="ink2" style="margin-top:20px">Der Wettbewerbsvorteil wandert <b>vom reinen Modell-Training</b> hin zu:</p>
      <div class="grid g4">${R.shifts.map((s, i) => `<div class="card"><div class="kicker">${i + 1} →</div><h3>${esc(s.to)}</h3><p class="ink2 small">${esc(s.detail)}</p></div>`).join("")}</div>`;
  }

  /* ---------- Top 10 ---------- */
  function top10() {
    let active = "Alle";
    const doms = ["Alle", ...R.domains];
    const f = $("#top10Filter");
    f.innerHTML = `<div class="seg" role="group" aria-label="Bereich filtern">${doms.map((d) => `<button type="button" data-d="${d}" aria-pressed="${d === active}">${d === "Alle" ? "Alle" : esc(d)}</button>`).join("")}</div>`;
    const draw = () => {
      $("#top10Grid").innerHTML = R.top10.filter((t) => active === "Alle" || t.domain === active).map((t) => `
        <article class="card fc"><span class="n">${String(t.n).padStart(2, "0")}</span>${domDot(t.domain)}
          <h3>${esc(t.title)}</h3><p class="ink2">${esc(t.text)}</p>${refChips(t.refs)}</article>`).join("");
    };
    f.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      active = b.dataset.d; f.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw();
    });
    draw();
  }

  /* ---------- Probability ranges (HTML range chart) ---------- */
  function probabilities() {
    const ticks = [0, 25, 50, 75, 100];
    const lvlName = { hoch: "Hoch", mittel: "Mittel", niedrig: "Niedrig" };
    let html = `<div class="scale"><span></span><div class="scale-ticks">${ticks.map((t) => `<span style="left:${t}%">${t} %</span>`).join("")}</div></div>`;
    for (const d of R.domains) {
      html += `<div class="prob-group"><h3><span class="dot" style="background:var(${DOMAIN_VAR[d]})"></span>${esc(R.domain_labels[d])}</h3>`;
      R.probabilities.filter((p) => p.domain === d).forEach((p, i) => {
        const openR = p.open && p.max === 100, openL = p.open && p.min === 0;
        const range = openR ? `> ${p.min} %` : openL ? `< ${p.max} %` : `${p.min}–${p.max} %`;
        const col = `var(${DOMAIN_VAR[d]})`;
        const bg = openR ? `linear-gradient(90deg, ${col} 55%, transparent)` : openL ? `linear-gradient(270deg, ${col} 55%, transparent)` : col;
        const valPos = p.max > 80 ? `right:calc(${100 - p.min}% + 6px)` : `left:calc(${p.max}% + 6px)`;
        html += `<div class="prob-row" data-i="${d}-${i}">
          <div class="prob-label"><span class="lvl">${lvlName[p.level]}</span>${esc(p.label)}</div>
          <div class="track" role="img" aria-label="${esc(range)}">
            <div class="bar" style="left:${p.min}%;width:${p.max - p.min}%;background:${bg}"></div>
            <span class="val" style="${valPos}">${esc(range)}</span></div></div>`;
      });
      html += `</div>`;
    }
    html += `<p class="src">Quelle: Abschnitt 3 des Abschlussberichts. Die Korridore sind qualitative Einschätzungen der Autor:innen, keine Modellrechnungen.</p>`;
    $("#probChart").innerHTML = html;
    R.domains.forEach((d) => R.probabilities.filter((p) => p.domain === d).forEach((p, i) => {
      bindTip($(`.prob-row[data-i="${d}-${i}"] .track`, $("#probChart")), `<b>${esc(R.domain_labels[d])}</b><br>${esc(p.label)}<br>Quellen: ${p.refs.join(", ")}`);
    }));
  }

  /* ---------- Roadmap ---------- */
  function roadmap() {
    $("#roadmapLegend").innerHTML = R.domains.map((d) => `<span><i style="background:var(${DOMAIN_VAR[d]})"></i>${esc(R.domain_labels[d])}</span>`).join("");
    const mon = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
    const when = (s) => { const p = s.split("-"); return p[2] ? `${+p[2]}. ${mon[+p[1] - 1]} 2027` : `${mon[+p[1] - 1]} 2027`; };
    $("#roadmapGrid").innerHTML = R.roadmap.map((q) => `
      <div class="quarter"><div class="qh"><b>${q.q} 2027</b><span class="muted small">${q.months}</span></div>
        ${q.items.map((it) => `<div class="ms" style="border-left-color:var(${DOMAIN_VAR[it.area]})"><span class="when">${when(it.date)}</span><h4>${esc(it.title)}</h4><p>${esc(it.text)}</p></div>`).join("")}
        ${refChips(q.refs)}</div>`).join("");
  }

  /* ---------- Chart.js helpers ---------- */
  const charts = [];
  function baseOpts(extra = {}) {
    const ink2 = css("--ink-2"), grid = css("--grid"), muted = css("--muted");
    return Object.assign({
      responsive: true, maintainAspectRatio: false, animation: { duration: 300 },
      interaction: { mode: "nearest", intersect: true },
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: css("--ink"), titleColor: css("--page"), bodyColor: css("--page"), padding: 10, cornerRadius: 8, displayColors: true, boxPadding: 4 },
      },
      scales: {
        x: { grid: { display: false }, border: { color: css("--axis") }, ticks: { color: muted, font: { size: 11 } } },
        y: { grid: { color: grid }, border: { display: false }, ticks: { color: muted, font: { size: 11 } }, title: { color: ink2 } },
      },
    }, extra);
  }
  function mk(id, cfg) {
    const el = document.getElementById(id); if (!el || !window.Chart) return null;
    const c = new Chart(el, cfg); charts.push(c); return c;
  }
  const alpha = (hex, a) => {
    const h = hex.replace("#", ""); const n = parseInt(h.length === 3 ? h.split("").map((x) => x + x).join("") : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  function hatch(color) {
    const c = document.createElement("canvas"); c.width = c.height = 8; const x = c.getContext("2d");
    x.fillStyle = alpha(color, 0.25); x.fillRect(0, 0, 8, 8);
    x.strokeStyle = color; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-2, 10); x.lineTo(10, -2); x.moveTo(6, 10); x.lineTo(10, 6); x.moveTo(-2, 2); x.lineTo(2, -2); x.stroke();
    return x.createPattern(c, "repeat");
  }
  const legendHtml = (items) => items.map((i) => `<span><i class="${i.hollow ? "hollow" : ""}" style="background:${i.color}"></i>${esc(i.label)}</span>`).join("");
  const bar = { borderRadius: 4, borderSkipped: "start", maxBarThickness: 36 };

  /* ---------- Cluster, matrix, citations ---------- */
  function clusters() {
    $("#clusterGrid").innerHTML = R.clusters.map((c) => `
      <div class="card"><div class="kicker">Cluster ${c.key}</div><h3>${esc(c.title)}</h3>
        <ul class="ticks">${c.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>${refChips(c.refs)}</div>`).join("");
    const ids = R.videos.map((v) => v.id);
    let h = `<table class="matrix"><thead><tr><th></th>${ids.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>`;
    R.top10.forEach((t) => {
      h += `<tr><th class="rowh" title="${esc(t.title)}">${t.n}. ${esc(t.title)}</th>`;
      ids.forEach((id) => {
        const on = t.refs.includes(id);
        h += `<td class="${on ? "on" : ""}" data-p="${t.n}" data-t="${id}" ${on ? `style="background:var(${DOMAIN_VAR[t.domain]})"` : ""}></td>`;
      });
      h += `</tr>`;
    });
    $("#matrix").innerHTML = h + `</tbody></table>`;
    $("#matrix").querySelectorAll("td.on").forEach((td) => {
      const t = R.top10[+td.dataset.p - 1], v = videoById[td.dataset.t];
      bindTip(td, `<b>${esc(td.dataset.t)} · ${esc(v.channel)}</b><br>${esc(v.title_short)}<br>→ Prognose ${t.n}: ${esc(t.title)}`);
    });
  }

  function clusterCharts() {
    const cites = Object.entries(R.citations).sort((a, b) => b[1] - a[1]);
    const regionOf = Object.fromEntries(R.videos.map((v) => [v.id, v]));
    mk("citeChart", {
      type: "bar",
      data: { labels: cites.map((c) => c[0]), datasets: [{ label: "Verweise", data: cites.map((c) => c[1]), backgroundColor: css("--s1"), ...bar, maxBarThickness: 14 }] },
      options: baseOpts({
        indexAxis: "y",
        plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { title: (i) => { const v = regionOf[i[0].label]; return `${i[0].label} · ${v.channel}`; }, label: (i) => `${i.raw} Verweise · ${regionOf[i.label].region}` } } },
        scales: { x: { grid: { color: css("--grid") }, border: { display: false }, ticks: { color: css("--muted"), font: { size: 11 } } }, y: { grid: { display: false }, ticks: { color: css("--ink-2"), font: { size: 11 }, autoSkip: false } } },
      }),
    });

    const jumps = R.metrics.filter((m) => m.before !== undefined && m.group === "KI-Fortschritt");
    const c1 = css("--s7"), c2 = css("--s1");
    $("#jumpLegend").innerHTML = legendHtml([{ label: "Vorher", color: c1 }, { label: "Nachher (Bericht)", color: c2 }]);
    mk("jumpChart", {
      type: "bar",
      data: { labels: jumps.map((m) => m.label), datasets: [
        { label: "Vorher", data: jumps.map((m) => m.before), backgroundColor: c1, ...bar },
        { label: "Nachher (Bericht)", data: jumps.map((m) => m.after), backgroundColor: c2, ...bar },
      ] },
      options: baseOpts({ scales: { ...baseOpts().scales, y: { ...baseOpts().scales.y, max: 100, ticks: { ...baseOpts().scales.y.ticks, callback: (v) => v + " %" } } },
        plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { label: (i) => `${i.dataset.label}: ${i.raw} %${jumps[i.dataIndex].note && i.datasetIndex ? " (" + jumps[i.dataIndex].note + ")" : ""}` } } } }),
    });
    $("#jumpFlag").textContent = "Faktencheck: Für den Remote Labor Index (41–53 %) fand sich keine Primärquelle; letzter CAIS-Wert 15,8 % (Juli 2026). ARC-AGI-3 meldet 62,7 % im Standard-Harness und bis 100 % in Spezial-Harnesses – den Wert 81 % gibt es so nicht.";

    const rob = [
      { l: "Humanoide mit produktiver Arbeit", v: 17.7, r: "T22" },
      { l: "Müllbeutel zubinden (DeepMind)", v: 44, r: "T11" },
      { l: "RoboCurve-Handgriffe (Opus 5.6)", v: 0.83, r: "T21" },
    ];
    mk("robotChart", {
      type: "bar",
      data: { labels: rob.map((r) => r.l), datasets: [{ label: "Quote", data: rob.map((r) => r.v), backgroundColor: css("--s2"), ...bar }] },
      options: baseOpts({ indexAxis: "y",
        scales: { x: { max: 100, grid: { color: css("--grid") }, border: { display: false }, ticks: { color: css("--muted"), callback: (v) => v + " %" } }, y: { grid: { display: false }, ticks: { color: css("--ink-2"), font: { size: 11 } } } },
        plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { label: (i) => `${fmt2.format(i.raw)} % · Quelle ${rob[i.dataIndex].r}` } } } }),
    });
    $("#robotFlag").textContent = "Faktencheck: Die 17,7 %-Marke ließ sich nicht belegen. IDC schätzt ~16 % produktive Einsätze für 2025 und ~30 % der Auslieferungen in H1 2026.";
  }

  /* ---------- Context series ---------- */
  function srcLine(s) {
    return `<p class="src">Quelle: ${(s.sources || []).slice(0, 3).map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join(" · ")}${s.note_en ? `<br><span title="${esc(s.note_en)}">Hinweis: ${esc(shortNote(s.key))}</span>` : ""}</p>`;
  }
  function shortNote(k) {
    return ({
      metr_horizon: "Nur von METR als Frontier markierte Modelle (Methodik TH1.1); Werte über 16 h liegen jenseits der verlässlichen Messgrenze. Der Bericht-Zielpunkt Juli 2027 ist eine Extrapolation.",
      hyperscaler_capex: "2020–2025 Ist laut SEC-Filings (ohne Finance Leases); 2026 ist das obere Ende der Guidance (Ist Q1–Q3: 497 Mrd. USD). Der Bericht nennt ~760 Mrd.",
      micron_revenue: "Geschäftsquartale; FQ1/FQ2-25 fehlen mangels bestätigter Quelle. FQ2-27 ist Guidance.",
      dram_contract_qoq: "Mitte der von TrendForce angegebenen Spannen; Q2–Q4 2026 sind Prognosen.",
      humanoid_shipments: "Quellen messen unterschiedlich (Produktion vs. Auslieferung); 2024 ist eine Obergrenze, 2026 eine Prognose.",
      devices: "IDC-Prognosen wurden 2026 mehrfach revidiert; 2023 (Smartphones) und 2024 (PCs) sind abgeleitet.",
    })[k] || "";
  }
  function contextCharts() {
    const S = D.series;
    const cards = [
      { id: "metrChart", t: "KI-Autonomie: METR-Zeithorizont", sub: "Aufgabenlänge (Menschen-Minuten), die Frontier-Modelle mit 50 % Erfolg lösen – logarithmisch", key: "metr_horizon", tall: true, legend: true },
      { id: "capexChart", t: "CapEx der vier US-Hyperscaler", sub: "Microsoft, Alphabet, Amazon, Meta – Mrd. USD pro Kalenderjahr", key: "hyperscaler_capex" },
      { id: "micronChart", t: "Micron-Quartalsumsatz", sub: "Mrd. USD je Geschäftsquartal – die Speicherwand in Zahlen", key: "micron_revenue" },
      { id: "dramChart", t: "DRAM-Vertragspreise", sub: "Veränderung gegenüber Vorquartal in % (TrendForce)", key: "dram_contract_qoq" },
      { id: "deviceChart", t: "Consumer-Hardware unter Druck", sub: "Weltweite Auslieferungen, Index 2025 = 100 (IDC)", key: "devices", legend: true },
      { id: "humanoidChart", t: "Humanoide Roboter weltweit", sub: "Auslieferungen bzw. Produktion pro Jahr (Stück)", key: "humanoid_shipments" },
    ];
    $("#contextGrid").innerHTML = cards.map((c) => {
      const s = c.key === "devices" ? { sources: [...S.smartphone_shipments.sources, ...S.pc_shipments.sources], note_en: "x", key: "devices" } : S[c.key];
      return `<div class="card chart-card"><h3>${c.t}</h3><div class="sub">${c.sub}</div>${c.legend ? `<div class="legend" id="${c.id}Legend"></div>` : ""}
        <div class="chart-box ${c.tall ? "" : "short"}"><canvas id="${c.id}" aria-label="${esc(c.t)}"></canvas></div>${srcLine(s)}</div>`;
    }).join("");

    // METR (decimal years on a linear x axis, log y)
    const dec = (d) => { const t = new Date(d + "T00:00:00Z"); const y = t.getUTCFullYear(); return y + (t - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)); };
    const mpts = S.metr_horizon.points.map((p) => ({ x: dec(p.x), y: p.y, label: p.label, lo: p.ci_low, hi: p.ci_high }));
    const last = mpts[mpts.length - 1];
    const target = { x: dec("2027-07-01"), y: 200 * 60, label: "Bericht-Extrapolation: ~200 h (Juli 2027)" };
    const s1 = css("--s1"), s2 = css("--s2"), ink2 = css("--ink-2");
    $("#metrChartLegend").innerHTML = legendHtml([{ label: "Gemessen (METR)", color: s1 }, { label: "Extrapolation laut Bericht [T11]", color: s2, hollow: true }]);
    const durLabel = (m) => m < 1 ? `${fmt.format(Math.round(m * 60))} s` : m < 60 ? `${fmt1.format(m)} min` : `${fmt1.format(m / 60)} h`;
    mk("metrChart", {
      type: "scatter",
      data: { datasets: [
        { label: "Gemessen (METR)", data: mpts, showLine: true, borderColor: s1, backgroundColor: s1, borderWidth: 2, pointRadius: 3, pointHoverRadius: 6, pointBorderWidth: 0 },
        { label: "Extrapolation laut Bericht", data: [{ x: last.x, y: last.y, label: last.label }, target], showLine: true, borderColor: s2, backgroundColor: s2, borderDash: [6, 5], borderWidth: 2, pointRadius: [0, 6], pointStyle: "rectRot" },
      ] },
      options: baseOpts({
        interaction: { mode: "nearest", intersect: false },
        scales: {
          x: { type: "linear", min: 2019, max: 2028, grid: { display: false }, border: { color: css("--axis") }, ticks: { color: css("--muted"), stepSize: 1, callback: (v) => Math.round(v) } },
          y: { type: "logarithmic", min: 0.03, max: 30000, grid: { color: css("--grid") }, border: { display: false },
            afterBuildTicks: (ax) => { ax.ticks = [0.1, 1, 10, 60, 600, 6000].map((v) => ({ value: v })); },
            ticks: { color: css("--muted"), callback: (v) => ({ 0.1: "6 s", 1: "1 min", 10: "10 min", 60: "1 h", 600: "10 h", 6000: "100 h" })[v] || null } },
        },
        plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: {
          title: (i) => i[0].raw.label,
          label: (i) => i.raw.lo !== undefined ? `${durLabel(i.raw.y)} (95 %-KI ${durLabel(i.raw.lo)}–${durLabel(i.raw.hi)})` : durLabel(i.raw.y),
        } } },
      }),
    });

    // CapEx
    const cap = S.hyperscaler_capex.points;
    mk("capexChart", {
      type: "bar",
      data: { labels: cap.map((p) => p.x), datasets: [{ label: "CapEx", data: cap.map((p) => p.y), backgroundColor: cap.map((p) => /Guidance/.test(p.label) ? hatch(s1) : s1), borderColor: s1, borderWidth: cap.map((p) => /Guidance/.test(p.label) ? 1.5 : 0), ...bar }] },
      options: baseOpts({ plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { label: (i) => `${fmt1.format(i.raw)} Mrd. USD · ${cap[i.dataIndex].label}` } } },
        scales: { ...baseOpts().scales, y: { ...baseOpts().scales.y, ticks: { ...baseOpts().scales.y.ticks, callback: (v) => v + " Mrd." } } } }),
    });

    // Micron
    const mic = S.micron_revenue.points;
    mk("micronChart", {
      type: "bar",
      data: { labels: mic.map((p) => p.x.split(" ")[0]), datasets: [{ label: "Umsatz", data: mic.map((p) => p.y), backgroundColor: mic.map((p) => /Guidance/.test(p.label) ? hatch(s1) : s1), borderColor: s1, borderWidth: mic.map((p) => /Guidance/.test(p.label) ? 1.5 : 0), ...bar }] },
      options: baseOpts({ plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { title: (i) => mic[i[0].dataIndex].x, label: (i) => `${fmt2.format(i.raw)} Mrd. USD · ${mic[i.dataIndex].label}` } } },
        scales: { ...baseOpts().scales, y: { ...baseOpts().scales.y, ticks: { ...baseOpts().scales.y.ticks, callback: (v) => v + " Mrd." } } } }),
    });

    // DRAM QoQ
    const dr = S.dram_contract_qoq.points;
    mk("dramChart", {
      type: "bar",
      data: { labels: dr.map((p) => p.x), datasets: [{ label: "QoQ", data: dr.map((p) => p.y), backgroundColor: dr.map((p) => /Prognose/.test(p.label) ? hatch(s1) : s1), borderColor: s1, borderWidth: dr.map((p) => /Prognose/.test(p.label) ? 1.5 : 0), ...bar }] },
      options: baseOpts({ plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { label: (i) => dr[i.dataIndex].label } } },
        scales: { ...baseOpts().scales, y: { ...baseOpts().scales.y, ticks: { ...baseOpts().scales.y.ticks, callback: (v) => "+" + v + " %" } } } }),
    });

    // Devices indexed to 2025 = 100 (one axis for two differently scaled series)
    const sp = S.smartphone_shipments.points, pc = S.pc_shipments.points;
    const years = [2023, 2024, 2025, 2026, 2027, 2028];
    const idx = (pts) => { const b = pts.find((p) => p.x === 2025).y; return years.map((y) => { const p = pts.find((q) => q.x === y); return p ? { x: String(y), y: +(p.y / b * 100).toFixed(1), abs: p.y, label: p.label } : null; }).filter(Boolean); };
    const spI = idx(sp), pcI = idx(pc);
    $("#deviceChartLegend").innerHTML = legendHtml([{ label: "Smartphones", color: s1 }, { label: "PCs", color: s2 }]);
    const fc = (ctx) => +ctx.p1.parsed.x >= 0 && +ctx.chart.data.labels[ctx.p1DataIndex] > 2025 ? [5, 4] : undefined;
    mk("deviceChart", {
      type: "line",
      data: { labels: years.map(String), datasets: [
        { label: "Smartphones", data: years.map((y) => spI.find((p) => p.x === String(y))?.y ?? null), borderColor: s1, backgroundColor: s1, borderWidth: 2, pointRadius: 4, segment: { borderDash: fc }, meta: spI },
        { label: "PCs", data: years.map((y) => pcI.find((p) => p.x === String(y))?.y ?? null), borderColor: s2, backgroundColor: s2, borderWidth: 2, pointRadius: 4, segment: { borderDash: fc }, meta: pcI },
      ] },
      options: baseOpts({ interaction: { mode: "index", intersect: false }, spanGaps: true,
        scales: { ...baseOpts().scales, y: { ...baseOpts().scales.y, min: 70, max: 110 } },
        plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { label: (i) => { const m = i.dataset.meta.find((p) => p.x === i.label); return m ? `${i.dataset.label}: Index ${fmt1.format(m.y)} · ${fmt.format(m.abs)} Mio. · ${m.label}` : null; } } } } }),
    });

    // Humanoids
    const hu = S.humanoid_shipments.points;
    mk("humanoidChart", {
      type: "bar",
      data: { labels: hu.map((p) => p.x), datasets: [{ label: "Stück", data: hu.map((p) => p.y), backgroundColor: hu.map((p) => /Prognose/.test(p.label) ? hatch(s2) : css("--s2")), borderColor: css("--s2"), borderWidth: hu.map((p) => /Prognose/.test(p.label) ? 1.5 : 0), ...bar, maxBarThickness: 56 }] },
      options: baseOpts({ plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { label: (i) => hu[i.dataIndex].label } } },
        scales: { ...baseOpts().scales, y: { ...baseOpts().scales.y, ticks: { ...baseOpts().scales.y.ticks, callback: (v) => fmt.format(v) } } } }),
    });
  }

  /* ---------- Fact check ---------- */
  const ST = {
    "bestätigt": { cls: "st-ok", icon: "✓", label: "Bestätigt", v: "--good" },
    "teilweise": { cls: "st-part", icon: "~", label: "Teilweise", v: "--warning" },
    "nicht gefunden": { cls: "st-none", icon: "?", label: "Nicht gefunden", v: "--muted" },
    "widersprochen": { cls: "st-no", icon: "✕", label: "Widersprochen", v: "--critical" },
  };
  const AREA_GROUP = { KI: "KI & Sicherheit", Security: "KI & Sicherheit", Policy: "KI & Sicherheit", Arbeit: "KI & Sicherheit" };
  const groupOf = (a) => AREA_GROUP[a] || "Hardware, Kapital & Robotik";
  const stBadge = (s) => { const x = ST[s] || ST["nicht gefunden"]; return `<span class="status ${x.cls}"><i>${x.icon}</i>${x.label}</span>`; };
  function factcheck() {
    const F = D.factcheck;
    const counts = {}; F.forEach((f) => counts[f.status] = (counts[f.status] || 0) + 1);
    const order = Object.keys(ST).filter((k) => counts[k]);
    $("#factSummary").innerHTML = `<h3>Ergebnis über alle 26 Aussagen</h3>
      <div class="statusbar">${order.map((k) => `<div style="flex:${counts[k]};background:var(${ST[k].v});${k === "teilweise" ? "color:#0b0b0b" : ""}">${counts[k]}</div>`).join("")}</div>
      <div class="legend">${order.map((k) => `<span>${stBadge(k)} <span class="tnum">${counts[k]}</span></span>`).join("")}</div>
      <p class="ink2 small">Kein Kernbefund wurde widerlegt. Häufigste Einschränkungen: zugespitzte Zahlen (Remote Labor Index, ARC-Score, KI-Cloud-Marge ~22 %, 17,7 % produktive Humanoide, 99 % CPO-Trimming-Yield), vorgezogene Termine (Samsung HBM4E laut Berichten schon Q1 2027) und Zuschreibungen, die nur Deutungen sind (Verdacht auf 256-Bit-ECC).</p>`;
    const vv = R.videos.filter((v) => v.verified).length;
    $("#videoVerify").innerHTML = `<h3>Quellen-Verifikation</h3>
      <div class="statusbar"><div style="flex:${vv};background:var(--good)">${vv}/25</div></div>
      <p class="ink2 small">Alle 25 Videos existieren; Titel, Kanal und Datum stimmen mit dem Bericht überein. Kleine Abweichungen: verkürzte Titel (T07, T09, T12), T12 ist eine Zusammenstellung dreier TV-Beiträge, T08 enthält ein gesponsertes Segment, T21 ist eine bezahlte Kooperation mit HP. T22 – eine Kernquelle der Robotik-Prognosen – hat nur rund 110 Aufrufe. Das nachträglich ersetzte T14 (Everlast AI) ist ebenfalls verifiziert.</p>`;

    let fs = "Alle", fg = "Alle";
    const groups = ["Alle", "KI & Sicherheit", "Hardware, Kapital & Robotik"];
    $("#factFilter").innerHTML = `<div class="seg" data-k="g">${groups.map((g) => `<button type="button" data-v="${g}" aria-pressed="${g === fg}">${g}</button>`).join("")}</div>
      <div class="seg" data-k="s">${["Alle", ...order].map((s) => `<button type="button" data-v="${s}" aria-pressed="${s === fs}">${s === "Alle" ? "Alle Status" : ST[s].label}</button>`).join("")}</div>`;
    const draw = () => {
      const rows = F.filter((f) => (fs === "Alle" || f.status === fs) && (fg === "Alle" || groupOf(f.area) === fg));
      $("#factTable").innerHTML = `<thead><tr><th>#</th><th>Aussage im Bericht</th><th>Status</th><th>Prüfnotiz (Recherche, englisch)</th><th>Belege</th></tr></thead><tbody>${rows.map((f) => `
        <tr><td class="num">${f.n}</td><td><div class="t-title">${esc(f.claim_de)}</div><div class="t-sub">${esc(f.area)} · ${(f.report_refs || []).join(", ")}</div></td>
        <td>${stBadge(f.status)}</td><td class="small ink2">${esc(f.note_en)}</td>
        <td class="small">${(f.sources || []).slice(0, 3).map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc((s.title || s.url).slice(0, 60))}</a>${s.date ? ` <span class="muted">(${esc(s.date)})</span>` : ""}`).join("<br>")}</td></tr>`).join("")}</tbody>`;
    };
    $("#factFilter").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const seg = b.parentElement;
      if (seg.dataset.k === "g") fg = b.dataset.v; else fs = b.dataset.v;
      seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw();
    });
    draw();
  }

  /* ---------- Debates ---------- */
  function debates() {
    $("#consensusGrid").innerHTML = R.consensus.map((c, i) => `<div class="card"><div class="kicker">Konsens ${i + 1}</div><h3>${esc(c.title)}</h3><p class="ink2">${esc(c.text)}</p>${refChips(c.refs)}</div>`).join("");
    $("#controGrid").innerHTML = R.controversies.map((c) => `<div class="card"><h3>${esc(c.q)}</h3>
      <div class="contro"><div class="camp"><b>Lager A · Beschleunigung</b>${esc(c.a)}${refChips(c.a_refs)}</div><div class="camp"><b>Lager B · Bremse</b>${esc(c.b)}${refChips(c.b_refs)}</div></div>
      <p class="verdict"><b>Einordnung 2027:</b> ${esc(c.verdict)}</p></div>`).join("");
    $("#regionalGrid").innerHTML = R.regional.map((r) => `<div class="card"><h3>${esc(r.region)}</h3><p class="ink2">${esc(r.text)}</p>${refChips(r.refs)}</div>`).join("");
    $("#wildGrid").innerHTML = R.wildcards.map((w) => `<div class="card"><div class="kicker" style="color:var(--critical)">Wildcard</div><h3>${esc(w.title)}</h3><p class="ink2">${esc(w.text)}</p>${refChips(w.refs)}</div>`).join("");
  }

  function recommendations() {
    $("#recoGrid").innerHTML = R.recommendations.map((g) => `<div class="card"><div class="kicker">Für</div><h3>${esc(g.audience)}</h3>
      <ul class="clean">${g.items.map((i) => `<li><b>${esc(i.title)}</b><br><span class="ink2">${esc(i.text)}</span>${refChips(i.refs)}</li>`).join("")}</ul></div>`).join("");
    $("#indicatorGrid").innerHTML = R.indicators.map((g) => `<div class="card"><h3>${esc(g.area)}</h3><ul class="ticks">${g.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>${refChips(g.refs)}</div>`).join("");
  }

  /* ---------- Sources (25) ---------- */
  function sources() {
    const regions = [...new Set(R.videos.map((v) => v.region))];
    let reg = "Alle";
    $("#srcFilter").innerHTML = `<div class="seg">${["Alle", ...regions].map((r) => `<button type="button" data-v="${r}" aria-pressed="${r === reg}">${r}</button>`).join("")}</div>`;
    const draw = () => {
      $("#srcTable").innerHTML = `<thead><tr><th>ID</th><th>Video</th><th>Region</th><th>Fokus</th><th>Zentrale 2027-Prognose</th><th class="num">Score</th><th class="num">Aufrufe</th><th class="num">Länge</th></tr></thead><tbody>${R.videos.filter((v) => reg === "Alle" || v.region === reg).map((v) => `
        <tr id="src-${v.id}"><td class="num"><b>${v.id}</b></td>
        <td><a class="t-title" href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.title_short)}</a><div class="t-sub">${esc(v.channel)}${v.guest ? " · " + esc(v.guest) : ""} · ${new Date(v.date).toLocaleDateString("de-DE")}</div><div class="t-sub" lang="${v.lang}">${esc(v.title)}</div></td>
        <td>${esc(v.region)}</td><td class="small">${esc(v.focus)}</td><td class="small ink2">${esc(v.finding)}</td>
        <td class="num">${fmt2.format(v.score)}</td><td class="num">${compact(v.views)}</td><td class="num">${Math.round(v.minutes)} min</td></tr>`).join("")}</tbody>`;
    };
    const A = R.addendum, U = P1.replacements || [];
    if (A) $("#updateCard").innerHTML = `<div class="kicker">Aktualisierung</div><h3>Everlast AI ergänzt: 2 von 130 Videos und 1 von 25 ersetzt</h3>
      <div class="table-wrap" style="margin:10px 0 14px"><table class="data"><thead><tr><th>Slot</th><th>Ersetzt</th><th>Neu</th><th class="num">Score</th></tr></thead><tbody>${U.map((u) => `<tr><td><b>${esc(u.slot)}</b></td><td class="small ink2"><a href="${esc(u.old_url)}" target="_blank" rel="noopener">${esc(u.old)}</a></td><td class="small">${esc(u.new)}<div class="t-sub">${esc(u.why)}</div></td><td class="num">${fmt2.format(u.old_score)} → <b>${fmt2.format(u.new_score)}</b></td></tr>`).join("")}</tbody></table></div>
      <h3>${esc(A.title)}</h3><div class="grid g3">${A.items.map((i) => `<div><b>${esc(i.title)}</b><p class="ink2 small">${esc(i.text)}</p></div>`).join("")}</div>
      <p class="verdict"><b>Quellenkritik:</b> ${esc(A.critique)}</p>`;
    $("#srcFilter").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; reg = b.dataset.v; $("#srcFilter").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); });
    draw();
    // Make chip links reveal filtered-out rows.
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#src-"]'); if (!a) return;
      if (reg !== "Alle") { reg = "Alle"; $("#srcFilter").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === "Alle")); draw(); }
    }, true);
  }

  /* ---------- Catalogue (130) ---------- */
  function catalog() {
    const C = D.catalog;
    const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;
    const totalViews = C.reduce((s, c) => s + c.views, 0);
    const totalMin = C.reduce((s, c) => s + c.minutes, 0);
    const best = [...C].sort((a, b) => b.score - a.score)[0];
    $("#catStats").innerHTML = [
      { v: "130", l: "verifizierte Videos (100 Halbjahr + 30 Dezember)" },
      { v: compact(totalViews), l: "Aufrufe insgesamt" },
      { v: fmt.format(Math.round(totalMin / 60)) + " h", l: "Gesamtlaufzeit" },
      { v: fmt2.format(avg(C.map((c) => c.score))), l: `Ø-Score · Spitze ${fmt2.format(best.score)} (${best.channel})` },
    ].map((s) => `<div class="card stat"><span class="v">${s.v}</span><span class="l">${esc(s.l)}</span></div>`).join("");

    const s1 = css("--s1"), sOther = css("--muted");
    const topLeg = legendHtml([{ label: "Top-25-Auswahl", color: s1 }, { label: "Übrige Videos", color: sOther }]);
    ["histLegend", "scatterLegend", "monthLegend"].forEach((id) => $("#" + id).innerHTML = topLeg);

    const bins = []; for (let b = 7.25; b <= 9.75; b += 0.25) bins.push(+b.toFixed(2));
    const binOf = (s) => bins.reduce((best, b) => Math.abs(b - s) < Math.abs(best - s) ? b : best, bins[0]);
    const hT = bins.map((b) => C.filter((c) => c.t && binOf(c.score) === b).length);
    const hO = bins.map((b) => C.filter((c) => !c.t && binOf(c.score) === b).length);
    mk("histChart", {
      type: "bar",
      data: { labels: bins.map((b) => fmt2.format(b)), datasets: [
        { label: "Top-25-Auswahl", data: hT, backgroundColor: s1, ...bar, borderSkipped: false, stack: "s" },
        { label: "Übrige Videos", data: hO, backgroundColor: sOther, ...bar, borderSkipped: false, stack: "s" },
      ] },
      options: baseOpts({ interaction: { mode: "index", intersect: false }, scales: { x: { ...baseOpts().scales.x, stacked: true, title: { display: true, text: "Gesamtscore", color: css("--muted") } }, y: { ...baseOpts().scales.y, stacked: true, ticks: { ...baseOpts().scales.y.ticks, stepSize: 5 } } } }),
    });

    const pt = (c) => ({ x: c.views, y: c.score, c });
    mk("scatterChart", {
      type: "scatter",
      data: { datasets: [
        { label: "Übrige Videos", data: C.filter((c) => !c.t).map(pt), backgroundColor: alpha(sOther, 0.9), pointRadius: 4, pointHoverRadius: 6 },
        { label: "Top-25-Auswahl", data: C.filter((c) => c.t).map(pt), backgroundColor: s1, pointRadius: 5, pointHoverRadius: 7, pointBorderColor: css("--surface"), pointBorderWidth: 1.5 },
      ] },
      options: baseOpts({
        scales: { x: { type: "logarithmic", grid: { color: css("--grid") }, border: { color: css("--axis") }, ticks: { color: css("--muted"), callback: (v) => [100, 1000, 10000, 100000, 1000000].includes(v) ? compact(v) : null }, title: { display: true, text: "Aufrufe", color: css("--muted") } },
          y: { ...baseOpts().scales.y, min: 7.2, max: 9.9, title: { display: true, text: "Score", color: css("--muted") } } },
        plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { title: (i) => `${i[0].raw.c.qid}${i[0].raw.c.t ? " · " + i[0].raw.c.t : ""} · ${i[0].raw.c.channel}`, label: (i) => [`${(i.raw.c.title_de || i.raw.c.title).slice(0, 70)}`, `Score ${fmt2.format(i.raw.y)} · ${fmt.format(i.raw.x)} Aufrufe`] } } },
      }),
    });

    const regs = P1.regions.map((r) => r.code);
    const rAvg = regs.map((r) => avg(C.filter((c) => c.region === r).map((c) => c.score)));
    mk("regionScoreChart", {
      type: "bar",
      data: { labels: ["USA", "China", "Japan", "DACH", "Südkorea", "Russland", "UK", "Indien", "Frankreich", "Spanisch"], datasets: [{ label: "Ø-Score", data: rAvg.map((v) => +v.toFixed(2)), backgroundColor: css("--s1"), ...bar }] },
      options: baseOpts({ scales: { ...baseOpts().scales, x: { ...baseOpts().scales.x, ticks: { ...baseOpts().scales.x.ticks, autoSkip: false, maxRotation: 45 } }, y: { ...baseOpts().scales.y, min: 7.5, max: 9.5 } },
        plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { title: (i) => P1.regions[i[0].dataIndex].name, label: (i) => `Ø-Score ${fmt2.format(i.raw)}` } } } }),
    });

    const months = ["07", "08", "09", "10", "11", "12"], mNames = ["Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
    mk("monthChart", {
      type: "bar",
      data: { labels: mNames, datasets: [
        { label: "Top-25-Auswahl", data: months.map((m) => C.filter((c) => c.t && c.date.slice(5, 7) === m).length), backgroundColor: s1, ...bar, borderSkipped: false, stack: "m" },
        { label: "Übrige Videos", data: months.map((m) => C.filter((c) => !c.t && c.date.slice(5, 7) === m).length), backgroundColor: sOther, ...bar, borderSkipped: false, stack: "m" },
      ] },
      options: baseOpts({ interaction: { mode: "index", intersect: false }, scales: { x: { ...baseOpts().scales.x, stacked: true }, y: { ...baseOpts().scales.y, stacked: true } } }),
    });

    // Dimension heatmap (sequential single hue)
    const dims = P1.weights;
    const vals = regs.map((r) => dims.map((d) => avg(C.filter((c) => c.region === r).map((c) => c[d.key]))));
    const flat = vals.flat(), lo = Math.min(...flat), hi = Math.max(...flat);
    const seq = ["--seq-1", "--seq-2", "--seq-3", "--seq-4", "--seq-5"];
    const step = (v) => seq[Math.min(4, Math.floor((v - lo) / (hi - lo + 1e-9) * 5))];
    let h = `<table class="data" style="min-width:560px"><thead><tr><th>Sprachraum</th>${dims.map((d) => `<th class="num">${esc(d.label)} (${Math.round(d.w * 100)} %)</th>`).join("")}<th class="num">Gesamt</th></tr></thead><tbody>`;
    regs.forEach((r, i) => {
      h += `<tr><td>${esc(P1.regions[i].name)}</td>${vals[i].map((v) => { const sv = step(v); const dark = seq.indexOf(sv) >= 3; return `<td class="num" style="background:var(${sv});color:${dark ? "var(--page)" : "var(--ink)"}">${fmt2.format(v)}</td>`; }).join("")}<td class="num"><b>${fmt2.format(rAvg[i])}</b></td></tr>`;
    });
    $("#dimHeat").innerHTML = h + `</tbody></table><p class="src">Farbstufe: niedrigster (${fmt2.format(lo)}) bis höchster (${fmt2.format(hi)}) Mittelwert. Im dunklen Modus sind die Stufen umgekehrt, damit hohe Werte stets kontrastreicher erscheinen.</p>`;
  }

  function catalogTable() {
    const C = D.catalog;
    let q = "", reg = "Alle", onlyTop = false, sortKey = "score", asc = false;
    $("#catFilter").innerHTML = `<input type="search" id="catSearch" placeholder="Suche in Titel, Kanal, Kernaussage …" aria-label="Katalog durchsuchen">
      <select id="catRegion" aria-label="Region"><option value="Alle">Alle Sprachräume</option>${P1.regions.map((r) => `<option value="${r.code}">${esc(r.name)}</option>`).join("")}</select>
      <label class="chk"><input type="checkbox" id="catTop"> nur Top-25-Auswahl</label>`;
    const cols = [
      { k: "qid", l: "ID" }, { k: "title", l: "Video" }, { k: "date", l: "Datum", s: true }, { k: "minutes", l: "Länge", s: true, num: true },
      { k: "views", l: "Aufrufe", s: true, num: true }, { k: "score", l: "Score", s: true, num: true }, { k: "summary", l: "Kernaussage" },
    ];
    const draw = () => {
      const ql = q.toLowerCase();
      const rows = C.filter((c) => (reg === "Alle" || c.region === reg) && (!onlyTop || c.t) &&
        (!ql || [c.title, c.title_de, c.channel, c.summary, c.qid, c.t].join(" ").toLowerCase().includes(ql)))
        .sort((a, b) => (a[sortKey] > b[sortKey] ? 1 : a[sortKey] < b[sortKey] ? -1 : 0) * (asc ? 1 : -1));
      $("#catCount").textContent = `${rows.length} von ${C.length} Videos`;
      $("#catTable").innerHTML = `<thead><tr>${cols.map((c) => `<th class="${c.num ? "num" : ""} ${sortKey === c.k ? "sorted" + (asc ? " asc" : "") : ""}" ${c.s ? `data-sort="${c.k}"` : ""}>${c.l}</th>`).join("")}</tr></thead><tbody>${rows.map((c) => `
        <tr class="${c.t ? "top" : ""}"><td class="num"><b>${c.qid}</b>${c.t ? `<br><a class="chip" href="#src-${c.t}">${c.t}</a>` : ""}</td>
        <td><a class="t-title" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}</a>${c.title_de ? `<div class="t-sub">${esc(c.title_de)}</div>` : ""}<div class="t-sub">${esc(c.channel)} · ${esc(c.region_name)}</div></td>
        <td class="num">${new Date(c.date).toLocaleDateString("de-DE")}</td><td class="num">${esc(c.length)}</td><td class="num">${esc(c.views_label)}</td>
        <td class="num" title="S ${c.S} · V ${c.V} · P ${c.P} · I ${c.I}"><b>${fmt2.format(c.score)}</b><span class="scorebar" style="width:${Math.max(4, (c.score - 7) * 16)}px"></span></td>
        <td class="small ink2">${esc(c.summary)}</td></tr>`).join("")}</tbody>`;
    };
    $("#catSearch").addEventListener("input", (e) => { q = e.target.value; draw(); });
    $("#catRegion").addEventListener("change", (e) => { reg = e.target.value; draw(); });
    $("#catTop").addEventListener("change", (e) => { onlyTop = e.target.checked; draw(); });
    $("#catTable").addEventListener("click", (e) => { const th = e.target.closest("th[data-sort]"); if (!th) return; const k = th.dataset.sort; if (sortKey === k) asc = !asc; else { sortKey = k; asc = false; } draw(); });
    draw();
  }

  /* ---------- Method ---------- */
  function method() {
    $("#methodCard").innerHTML = `<h3>Zweistufiges Vorgehen</h3>
      <ul class="ticks">
        <li><b>Phase 1:</b> ${P1.meta.channels} kuratierte Fachkanäle in ${P1.meta.regions} Sprachräumen; ${P1.meta.videos} live verifizierte Videos (${esc(P1.meta.split)}).</li>
        <li><b>Bewertung:</b> Gesamtscore = ${P1.weights.map((w) => `${fmt2.format(w.w)} · ${w.label}`).join(" + ")}.</li>
        <li><b>Phase 2:</b> 25 Videos ausgewählt (9× KI, 6× Robotik, 6× Computing/Quanten, 4× Geopolitik/Wirtschaft/Sicherheit); alle 25 Transkripte vollständig ausgelesen.</li>
        <li><b>Aktualisierung:</b> ${esc(P1.meta.update || "")} <a href="#updateCard">Details</a></li>
        <li><b>Diese Website:</b> zusätzlich 26 Kernaussagen per Web-Recherche geprüft, 25 Video-Quellen per YouTube-Metadaten verifiziert und 9 Kontext-Zeitreihen ergänzt.</li>
      </ul>
      <h3 style="margin-top:18px">Phase-1-Executive-Summary</h3>
      <ul class="clean">${P1.summary.map((s) => `<li><b>${esc(s.title)}:</b> <span class="ink2">${esc(s.text)}</span></li>`).join("")}</ul>
      <details style="margin-top:14px"><summary>Alle 50 Fachkanäle</summary><ul class="clean" style="margin-top:8px">${P1.regions.map((r) => `<li><b>${esc(r.name)} (${esc(r.lang)}):</b> <span class="ink2">${r.channels.map(esc).join(" · ")}${r.extra.length ? ` <span class="muted">(+ ${r.extra.map(esc).join(", ")})</span>` : ""}</span></li>`).join("")}</ul></details>
      <details style="margin-top:10px"><summary>Weitere verifizierte Dezember-Highlights</summary><ul class="clean" style="margin-top:8px">${P1.extras.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a> <span class="muted">(${esc(x.region)}, ${esc(x.date)})</span></li>`).join("")}</ul></details>`;
    $("#biasCard").innerHTML = `<h3>Biases &amp; Datenlücken</h3><ul class="clean">${R.biases.map((b) => `<li><b>${esc(b.title)}:</b> <span class="ink2">${esc(b.text)}</span></li>`).join("")}
      <li><b>Faktencheck-Grenzen:</b> <span class="ink2">Geprüft wurden öffentlich auffindbare Quellen, überwiegend Sekundärberichte; Transkriptinhalte selbst wurden nicht erneut ausgewertet.</span></li></ul>`;
    $("#regionTable").innerHTML = `<thead><tr><th>Region</th><th>Diskurs-Kern (H2/Dez 2026)</th><th>Regionale Stärke</th><th>Blinder Fleck</th></tr></thead><tbody>${P1.regions.map((r) => `<tr><td><b>${esc(r.name)}</b></td><td class="small">${esc(r.core)}</td><td class="small ink2">${esc(r.strength)}</td><td class="small ink2">${esc(r.blind)}</td></tr>`).join("")}</tbody>`;
    $("#trendGrid").innerHTML = P1.trends.map((t, i) => `<div class="card"><div class="kicker">Trend ${i + 1}</div><h3>${esc(t.title)}</h3><p class="ink2 small">${esc(t.text)}</p></div>`).join("");
  }

  /* ---------- Charts lifecycle & theme ---------- */
  function drawCharts() {
    charts.splice(0).forEach((c) => c.destroy());
    if (window.Chart) {
      Chart.defaults.font.family = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
      Chart.defaults.color = css("--muted");
    }
    clusterCharts(); contextCharts(); sourcesChartOnly(); catalog();
    if (!window.Chart) {
      document.querySelectorAll(".chart-box").forEach((b) => b.innerHTML = `<p class="muted small">Diagramm-Bibliothek konnte nicht geladen werden.</p>`);
    }
  }

  function theme() {
    const btn = $("#themeBtn");
    btn.addEventListener("click", () => {
      const cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      redraw();
    });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", redraw);
  }
  const redraw = () => drawCharts();

  function navSpy() {
    const links = [...document.querySelectorAll(".nav a")];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
  }

  // Boot
  hero(); top10(); probabilities(); roadmap(); clusters(); factcheck(); debates(); recommendations(); method();
  sources(); catalogTable(); drawCharts();
  function sourcesChartOnly() {
    const regions = [...new Set(R.videos.map((v) => v.region))];
    mk("regionChart", { type: "bar", data: { labels: regions, datasets: [{ label: "Videos", data: regions.map((r) => R.videos.filter((v) => v.region === r).length), backgroundColor: css("--s1"), ...bar }] },
      options: baseOpts({ scales: { ...baseOpts().scales, y: { ...baseOpts().scales.y, ticks: { ...baseOpts().scales.y.ticks, stepSize: 1 } } } }) });
    const byViews = [...R.videos].sort((a, b) => b.views - a.views);
    mk("reachChart", { type: "bar", data: { labels: byViews.map((v) => v.id), datasets: [{ label: "Aufrufe", data: byViews.map((v) => v.views), backgroundColor: css("--s3"), ...bar }] },
      options: baseOpts({ scales: { ...baseOpts().scales, x: { ...baseOpts().scales.x, ticks: { ...baseOpts().scales.x.ticks, autoSkip: false, maxRotation: 90, font: { size: 10 } } },
        y: { ...baseOpts().scales.y, type: "logarithmic", ticks: { ...baseOpts().scales.y.ticks, callback: (v) => [100, 1000, 10000, 100000, 1000000].includes(v) ? compact(v) : null } } },
        plugins: { ...baseOpts().plugins, tooltip: { ...baseOpts().plugins.tooltip, callbacks: { title: (i) => `${byViews[i[0].dataIndex].id} · ${byViews[i[0].dataIndex].channel}`, label: (i) => `${fmt.format(i.raw)} Aufrufe` } } } }) });
  }
  theme(); navSpy();
})();
