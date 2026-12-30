# Technologie-Prognosen 2027

Interaktive Aufbereitung eines zweistufigen YouTube-Deep-Research zu KI, Robotik, Halbleitern und Sicherheit im Jahr 2027 – mit unabhängigem Faktencheck und zusätzlichen Kontext-Daten.

**Website:** https://kirchlive.github.io/tech-prognosen-2027/

## Promptweg

So ist das Projekt entstanden: erst die Recherche mit Gemini, dann Repo und Website mit Claude Code. Die Prompts stehen wörtlich, die Antworten sind knapp zusammengefasst.

### Teil A – Recherche mit Gemini

Werkzeug: [gemini.google.com](https://gemini.google.com), Modell „Neon High“.

| # | Prompt | Antwort (Zusammenfassung) |
|---|---|---|
| A1 | „Erstelle bitte einen umfassenden und detaillierten Prompt zu folgender Aufgabe:“ + Aufgabenbeschreibung (siehe unten) | Ein kopierfertiger **Master-Prompt** für ein zweistufiges Deep Research: Rolle, Themen-Scope, Zeitrahmen, Phase 1 (10 Sprachräume, 50 Kanäle, 130 Videos, Bewertungsmatrix, Bericht 1) und Phase 2 (Top 25, Volltranskripte, Abschlussbericht 2027), dazu Qualitätsregeln gegen erfundene Inhalte. Außerdem drei Praxis-Hinweise, etwa zweistufig vorzugehen. → [`docs/MASTER-PROMPT.md`](docs/MASTER-PROMPT.md) |
| A2 | „Phase 1 des Prompts bitte umfassend umsetzen.“ | Gemini meldete, **keine Live-Suche** zur Verfügung zu haben, und erfand deshalb keine Videos. Geliefert wurden nur die Schritte 1.1 und 1.2: die 10 begründeten Sprachräume, ein vorläufiges Verzeichnis mit 50 Kanälen (Abonnentenzahlen und URLs als „Live-Verifikation offen“ markiert) und die Score-Formel 0,30·S + 0,25·V + 0,25·P + 0,20·I. |
| A3 | „Bitte sinnvoll entsprechend nach Prompt umfassend und detailliert fortsetzen.“ | Wieder ohne Such-Kontingent. Stattdessen kamen Arbeitsgrundlagen: ein Länder- und Diskursraster, fünf Recherche-Pakete à 2 Sprachräume mit einem Paket-Prompt, eine Python-Pipeline (yt-dlp + youtube-transcript-api), ein Quotenmodell für die Top 25, ein Extraktionsblatt pro Transkript und ein Prüfkatalog für die Prognosen. |
| A4 | „Bitte entsprechender Prompt und Empfehlung eigenständig sinnvoll umsetzen.“ | **Bericht 1** mit 130 Videos aus 10 Sprachräumen, als live verifiziert angegeben. Enthalten sind Scores, Kernaussagen, Regionenvergleich und Trend-Landkarte. Kanäle ohne passende Uploads wurden ersetzt. Am Ende stand ein Vorschlag für die Top-25-Auswahl mit der Bitte um Freigabe. → [`PHASE1.md`](PHASE1.md) |
| A5 | „Sehr valider Bericht und Ergebnisse. Ja bitte, nach Prompt und wie empfohlen, fortfahren.“ | Der **Abschlussbericht „Technologie-Prognosen 2027“** aus 25 ausgewerteten Transkripten (25/25). Er enthält Makro-These, Top-10-Prognosen, Tiefenprognosen mit Eintrittswahrscheinlichkeiten in vier Bereichen, Konsens und Kontroversen, Roadmap Q1–Q4, Empfehlungen und Quellenverzeichnis. → [`REPORT.md`](REPORT.md) |

<details>
<summary>Aufgabenbeschreibung aus Prompt A1 (wörtlich)</summary>

> Führe bitte ein umfassendes Deep Research auf YouTube durch in den Themenbereich AI, Roboting, Computing und allem einhergehendem.
>
> Finde bitte im ersten Schritt die jeweils fünf größten und relevantesten Channel von den zehn relevantesten Nationen bzw. Sprachen für diese Bereiche, unter anderem USA, China, Japan, Deutschland, Südkorea, Russland, usw.
>
> Finde die jeweils zehn relevantesten, wichtigsten und informativsten Videos letzten halben Jahres pro Sprache anhand der zugehörigen Channels des letzten halben Jahres. Zusätzlich nochmal die drei relevantesten Videos aus dem letzten Monat.
>
> Priorität bei der Auswahl der Videos bei Relevanz, Wichtigkeit und Informationsgehalt sind Darstellung des aktuellen Stands, Vorkommnisse und Prognosen zu den Themenbereichen.
>
> Nach Umsetzung dieses Teilbereichs soll Ein Bericht mit allen Daten, Informationen, Erkenntnissen, Findings sowie eine Auflistung der Auswahl mit Bewertung erstellt werden.
>
> im nächsten Schritt soll auf Grundlage aller Daten aus dem Research und des Berichts eine Auswahl der 25 relevantesten Videos erstellt werden, von denen umfassend jedes einzelne Transkript vollständig ausgelesen und analysiert wird. Wenn alles umfassend erfasst, vollständig alle Daten, Informationen, Erkenntnisse und Findings nutzen, um einen umfassenden und detaillierten Abschlussbericht zu den Prognosen für 2027 zu den Themenbereichen generiert werden.

</details>

### Teil B – Repo und Website mit Claude Code

Werkzeug: Claude Code (Claude Opus 5.5).

| # | Prompt | Antwort (Zusammenfassung) |
|---|---|---|
| B1 | „Kannst du bitte folgende Daten als GitHub-Repo uploaden und als GitHub.io HTML-Webseite übersichtlich mit zusätzlichen Visualisierungen bereitstellen. Falls benötigt, gerne eigenständig erweiterten Research mit so vielen Agenten wie möglich und sinnvollc zu Daten für die IO-Generierung.“ + Abschlussbericht aus A5 | Bericht als `REPORT.md` und strukturierte Daten in `data/`. Fünf Research-Agenten liefen parallel: zwei prüften die Metadaten der 25 Videos (alle existieren), zwei machten Faktenchecks zu 26 Kernaussagen (15 bestätigt, 9 teilweise, 2 nicht gefunden, 0 widerlegt), einer sammelte 9 Kontext-Zeitreihen (METR, CapEx, Micron, DRAM, PC/Smartphone, Humanoide). Daraus entstand die Website mit Chart.js, Hell- und Dunkelmodus und mobiler Ansicht, veröffentlicht als öffentliches Repo mit GitHub Pages. |
| B2 | „Für die Vollständigkeit hier noch die vollständigen Listen, aus denen die Auswahl getroffen wurde.“ + Bericht 1 aus A4 | Alle 130 Videos sind als `data/catalog.tsv` erfasst. Neu auf der Website: ein Katalog-Abschnitt mit Score-Verteilung, Reichweite gegen Qualität, Score je Sprachraum, Veröffentlichungen pro Monat und Bewertungsprofil, dazu eine durchsuchbare Tabelle. `PHASE1.md` wird aus den Daten generiert. |
| B3 | „Kannst du in die Repo Readme den genauen Promptweg, den ich verwendet habe, hier die Prompts, die ich Gemini über die Website gemini.google.com mit dem Modell Neon High gegeben habe. Sowie die Prompts, die ich dir zur Repo-Generierung gegeben habe, ssowie jeweils einer knappen Zusammenfassung der gegebenen Antwort, simpel und übersichtlich in der readme darstellen und pushen“ + Gemini-Verlauf | Dieser Abschnitt sowie [`docs/MASTER-PROMPT.md`](docs/MASTER-PROMPT.md). |

> **Hinweis zur Quellenlage:** In A2 und A3 gab Gemini an, keinen Suchzugriff zu haben; ab A4 bezeichnete es die Daten als live verifiziert. Unabhängig davon wurden in B1 alle 25 Videos der Tiefenanalyse über YouTube-Metadaten bestätigt; Titel, Kanal und Datum stimmen. Die Inhalte der Transkripte selbst wurden nicht erneut ausgewertet; die Zahlen dazu prüft der Faktencheck.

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
| `docs/MASTER-PROMPT.md` | Von Gemini erzeugter Master-Prompt (Promptweg A1) |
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
