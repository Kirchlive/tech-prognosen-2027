# Technologie-Prognosen 2027

Interaktive Aufbereitung eines zweistufigen YouTube-Deep-Research zu KI, Robotik, Halbleitern und Sicherheit im Jahr 2027 – mit unabhängigem Faktencheck und zusätzlichen Kontext-Daten.

**Website:** https://kirchlive.github.io/tech-prognosen-2027/

## Inhalt

| Datei | Inhalt |
|---|---|
| [`REPORT.md`](REPORT.md) | Abschlussbericht „Technologie-Prognosen 2027“ (25 tiefenanalysierte Transkripte) |
| [`PHASE1.md`](PHASE1.md) | Bericht 1: vollständiger Katalog der 130 Videos aus 10 Sprachräumen, Methodik, Regionenvergleich, Top-25-Auswahl (generiert) |
| `index.html`, `assets/` | Statische Website (GitHub Pages), Diagramme mit Chart.js 4.4.1 |
| `data/report.json` | Strukturierte Daten des Abschlussberichts (Prognosen, Wahrscheinlichkeiten, Roadmap, Debatten, 25 Quellen) |
| `data/phase1.json` | Phase-1-Struktur: Kanäle, Regionen, Trends, Top-25-Zuordnung |
| `data/catalog.tsv` → `data/catalog.json` | Alle 130 Videos mit Datum, Länge, Aufrufen und Scores (S/V/P/I) |
| `data/research/` | Zusätzliche Recherche vom 30.12.2026: Video-Metadaten-Verifikation, zwei Faktenchecks (26 Aussagen), 9 Kontext-Zeitreihen |
| `tools/build.py` | Führt alle Daten zu `assets/data.js` zusammen und erzeugt `PHASE1.md` |

## Website-Abschnitte

Top-10-Prognosen · Wahrscheinlichkeitskorridore · Roadmap 2027 · Cluster und Quellen-Matrix · Kontext-Daten (METR-Zeithorizont, Hyperscaler-CapEx, Micron, DRAM-Preise, PC/Smartphone, Humanoide) · Faktencheck · Konsens, Kontroversen und Wildcards · Empfehlungen und Frühindikatoren · 25 Quellen · Katalog mit 130 Videos · Methodik.

## Lokal bauen und ansehen

```sh
python3 tools/build.py          # nach Änderungen an data/ oder REPORT.md
python3 -m http.server 8000     # dann http://localhost:8000
```

`index.html` funktioniert auch direkt per Doppelklick, weil die Daten als `assets/data.js` eingebunden sind.

## Hinweise zur Datenqualität

- Prognosen, Wahrscheinlichkeiten und Bewertungen stammen aus dem Deep-Research-Bericht. Die Wahrscheinlichkeiten sind qualitative Einschätzungen.
- Der Faktencheck (`data/research/factcheck_*.json`) hat 15 Aussagen bestätigt, 9 teilweise bestätigt und 2 nicht gefunden; keine wurde widerlegt. Die Prüfnotizen sind englisch.
- Die Kontext-Zeitreihen kennzeichnen Prognosen und Guidance; Lücken wurden bewusst nicht aufgefüllt.
