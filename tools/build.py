#!/usr/bin/env python3
"""Merge report, Phase 1 catalogue and research results into assets/data.js.

Run from the repository root:  python3 tools/build.py
"""
import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

REGION_NAMES = {
    "US": "USA", "CN": "China", "JP": "Japan", "DE": "DACH", "KR": "Südkorea",
    "RU": "Russland", "UK": "UK", "IN": "Indien", "FR": "Frankreich", "ES": "Spanisch",
}


def de_num(s):
    return float(s.replace(",", ".")) if s else None


def views(s):
    s = s.strip()
    m = re.match(r"([\d,]+)\s*(Mio\.|Tsd\.)", s)
    if not m:
        return None
    v = de_num(m.group(1))
    return int(round(v * (1_000_000 if m.group(2) == "Mio." else 1_000)))


def minutes(s):
    parts = [int(p) for p in s.split(":")]
    if len(parts) == 3:
        return round(parts[0] * 60 + parts[1] + parts[2] / 60, 1)
    return round(parts[0] + parts[1] / 60, 1)


def de_date(s):
    d, m, y = s.split(".")
    return f"{y}-{m}-{d}"


def load_catalog(top25):
    by_qid = {t["qid"]: t for t in top25}
    rows = []
    with open(DATA / "catalog.tsv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh, delimiter="\t"):
            qid = r["qid"]
            region, period, _ = qid.split("-")
            t = by_qid.get(qid)
            rows.append({
                "qid": qid,
                "region": region,
                "region_name": REGION_NAMES[region],
                "period": "Dez. 2026" if period == "1M" else "Jul–Dez 2026",
                "title": r["title"],
                "title_de": r["title_de"] or None,
                "channel": r["channel"],
                "date": de_date(r["date"]),
                "length": r["length"],
                "minutes": minutes(r["length"]),
                "views_label": r["views"],
                "views": views(r["views"]),
                "url": f"https://www.youtube.com/watch?v={r['yt']}",
                "S": de_num(r["S"]), "V": de_num(r["V"]), "P": de_num(r["P"]), "I": de_num(r["I"]),
                "score": de_num(r["score"]),
                "summary": r["summary"],
                "t": t["t"] if t else None,
                "pillar": t["pillar"] if t else None,
            })
    return rows


def citation_counts(report_md):
    # Count source references in the analytical sections only (1, 2.2–6), not in the
    # overview table (2.1) or the bibliography (7).
    text = report_md
    start_21 = text.index("### 2.1")
    start_22 = text.index("### 2.2")
    start_7 = text.index("## 7.")
    body = text[:start_21] + text[start_22:start_7]
    counts = {}
    for m in re.finditer(r"\[([^\]]*T\d\d[^\]]*)\]", body):
        for t in re.findall(r"T\d\d", m.group(1)):
            counts[t] = counts.get(t, 0) + 1
    return dict(sorted(counts.items()))


def write_phase1_md(phase1, catalog):
    p = phase1
    m = p["meta"]
    out = [
        "# Bericht 1: Globales YouTube Deep Research (Phase 1)",
        "",
        "Themenbereiche: Künstliche Intelligenz, Robotik & Embodied AI, Computing & Halbleiter sowie angrenzende Felder",
        "",
        f"**Stichtag der Live-Erhebung:** 30. Dezember 2026 · **Datenbestand:** {m['regions']} Nationen/Sprachräume · "
        f"{m['channels']} kuratierte Fachkanäle · {m['videos']} live verifizierte YouTube-Videos ({m['split']})",
        "",
        "> Diese Datei wird von `tools/build.py` aus `data/phase1.json` und `data/catalog.tsv` erzeugt.",
        "",
        f"> **{m['update']}**" if m.get("update") else "",
        "",
        "## 1. Executive Summary der Phase 1",
        "",
    ]
    out += [f"- **{s['title']}:** {s['text']}" for s in p["summary"]]
    out += ["", "## 2. Methodik", "", "Jedes Video wurde auf einer Skala von 1 bis 10 in vier Dimensionen bewertet:", "",
            "Gesamtscore = " + " + ".join(f"{w['w']:.2f} · {w['label']} ({w['key']})" for w in p["weights"]), "",
            "### Kanal-Verzeichnis (50 Kanäle)", "", "| Nation / Sprache | Kanäle | Ergänzend |", "|---|---|---|"]
    out += [f"| {r['name']} ({r['lang']}) | {' · '.join(r['channels'])} | {', '.join(r['extra']) or '–'} |" for r in p["regions"]]
    out += ["", "## 3. Vollständiger Video-Katalog (130 Videos)", ""]
    for r in p["regions"]:
        rows = [c for c in catalog if c["region"] == r["code"]]
        out += [f"### {r['name']} – {len(rows)} Videos", "",
                "| ID | Titel & Kanal | Datum | Länge | Aufrufe | S / V / P / I → Gesamt | Kernaussage |",
                "|---|---|---|---|---|---|---|"]
        for c in rows:
            de = f" ({c['title_de']})" if c["title_de"] else ""
            top = f" **[{c['t']}]**" if c["t"] else ""
            def n(x):
                return f"{x:.1f}".replace(".", ",")
            score = f"{c['score']:.2f}".replace(".", ",")
            date = f"{c['date'][8:10]}.{c['date'][5:7]}.{c['date'][:4]}"
            title = c["title"].replace("|", "/")
            out.append(
                f"| {c['qid']}{top} | [{title}]({c['url']}){de} · {c['channel']} | {date} | {c['length']} | "
                f"{c['views_label']} | {n(c['S'])} / {n(c['V'])} / {n(c['P'])} / {n(c['I'])} → {score} | {c['summary']} |")
        out.append("")
    out += ["Weitere verifizierte Dezember-Highlights:", ""]
    out += [f"- [{x['title']}]({x['url']}) ({x['region']}, {x['date']})" for x in p["extras"]]
    out += ["", "## 4. Länder- & Regionenvergleich", "", "| Region | Diskurs-Kern | Regionale Stärke | Blinder Fleck |", "|---|---|---|---|"]
    out += [f"| {r['name']} | {r['core']} | {r['strength']} | {r['blind']} |" for r in p["regions"]]
    out += ["", "## 5. Themen- und Trend-Landkarte (Jul–Dez 2026)", ""]
    out += [f"- **{t['title']}:** {t['text']}" for t in p["trends"]]
    out += ["", "## 6. Top-25-Auswahl für Phase 2", "",
            "9× AI, 6× Robotik & Embodied AI, 6× Computing/Halbleiter/Quanten, 4× Geopolitik/Wirtschaft/Sicherheit; "
            "14 Halbjahres- und 11 Dezember-Videos.", "", "| Top-ID | Quell-ID | Säule | Video | Score | Begründung |", "|---|---|---|---|---|---|"]
    by = {c["qid"]: c for c in catalog}
    for t in p["top25"]:
        c = by[t["qid"]]
        score = f"{c['score']:.2f}".replace(".", ",")
        out.append(f"| {t['t']} | {t['qid']} | {t['pillar']} | [{c['title_de'] or c['title']}]({c['url']}) · "
                   f"{c['channel']} | {score} | {t['why']} |")
    (ROOT / "PHASE1.md").write_text("\n".join(out) + "\n", encoding="utf-8")


def stamp_assets():
    """Append content hashes to asset URLs so browsers never mix cached and new files."""
    import hashlib
    html_path = ROOT / "index.html"
    html = html_path.read_text(encoding="utf-8")
    for name in ("style.css", "data.js", "app.js"):
        digest = hashlib.sha1((ROOT / "assets" / name).read_bytes()).hexdigest()[:10]
        html = re.sub(rf"assets/{re.escape(name)}\?v=[0-9a-z]+", f"assets/{name}?v={digest}", html)
    html_path.write_text(html, encoding="utf-8")


def main():
    report = json.loads((DATA / "report.json").read_text(encoding="utf-8"))
    phase1 = json.loads((DATA / "phase1.json").read_text(encoding="utf-8"))
    research = DATA / "research"
    meta_videos = {}
    for f in ("videos_a.json", "videos_b.json"):
        for v in json.loads((research / f).read_text(encoding="utf-8")):
            meta_videos[v["id"]] = v
    fact = (json.loads((research / "factcheck_ai.json").read_text(encoding="utf-8"))
            + json.loads((research / "factcheck_hw.json").read_text(encoding="utf-8")))
    for i, f in enumerate(fact, 1):
        f["n"] = i
    series = json.loads((research / "series.json").read_text(encoding="utf-8"))["series"]

    catalog = load_catalog(phase1["top25"])
    qid_by_t = {t["t"]: t["qid"] for t in phase1["top25"]}
    cat_by_qid = {c["qid"]: c for c in catalog}
    for v in report["videos"]:
        c = cat_by_qid[qid_by_t[v["id"]]]
        m = meta_videos.get(v["id"], {})
        v.update({
            "qid": c["qid"], "score": c["score"], "views": m.get("views") or c["views"],
            "minutes": m.get("duration_min") or c["minutes"], "pillar": c["pillar"],
            "verified": bool(m.get("exists")), "verify_note": m.get("discrepancy"),
            "title_full": m.get("title"),
        })

    report["citations"] = citation_counts((ROOT / "REPORT.md").read_text(encoding="utf-8"))
    site = {"report": report, "phase1": phase1, "catalog": catalog,
            "factcheck": fact, "series": {s["key"]: s for s in series}}
    out = ROOT / "assets" / "data.js"
    out.write_text("window.SITE_DATA = " + json.dumps(site, ensure_ascii=False) + ";\n",
                   encoding="utf-8")
    (DATA / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=1),
                                       encoding="utf-8")
    write_phase1_md(phase1, catalog)
    stamp_assets()
    print(f"catalog={len(catalog)} videos={len(report['videos'])} facts={len(fact)} "
          f"series={len(series)} citations={sum(report['citations'].values())} -> {out}")


if __name__ == "__main__":
    main()
