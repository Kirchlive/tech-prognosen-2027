# Technologie-Prognosen 2027

Interaktive Aufbereitung eines zweistufigen YouTube-Deep-Research zu KI, Robotik, Halbleitern und Sicherheit im Jahr 2027 – mit unabhängigem Faktencheck und zusätzlichen Kontext-Daten.

**Website:** https://kirchlive.github.io/tech-prognosen-2027/

## Promptweg

So ist das Projekt entstanden: erst die Recherche mit Gemini, dann Repo und Website mit Claude Code. Die Prompts sind sprachlich leicht geglättet (Rechtschreibung und Satzbau), inhaltlich aber unverändert. Die Antworten sind knapp zusammengefasst.

### Teil A – Recherche mit Gemini

Werkzeug: [gemini.google.com](https://gemini.google.com), Modell „Neon High“.

#### A1 – Master-Prompt erstellen lassen

**Prompt**

> Erstelle bitte einen umfassenden und detaillierten Prompt zu folgender Aufgabe:
>
> Führe bitte ein umfassendes Deep Research auf YouTube zu den Themenbereichen AI, Robotik, Computing und allem, was damit einhergeht, durch.
>
> Finde bitte im ersten Schritt die jeweils fünf größten und relevantesten Channels der zehn relevantesten Nationen bzw. Sprachen für diese Bereiche, unter anderem USA, China, Japan, Deutschland, Südkorea, Russland usw.
>
> Finde pro Sprache anhand der zugehörigen Channels die jeweils zehn relevantesten, wichtigsten und informativsten Videos des letzten halben Jahres. Zusätzlich noch einmal die drei relevantesten Videos aus dem letzten Monat.
>
> Bei der Auswahl der Videos haben Relevanz, Wichtigkeit und Informationsgehalt Priorität, insbesondere die Darstellung des aktuellen Stands, Vorkommnisse und Prognosen zu den Themenbereichen.
>
> Nach Umsetzung dieses Teilbereichs soll ein Bericht mit allen Daten, Informationen, Erkenntnissen und Findings sowie einer Auflistung der Auswahl mit Bewertung erstellt werden.
>
> Im nächsten Schritt soll auf Grundlage aller Daten aus dem Research und dem Bericht eine Auswahl der 25 relevantesten Videos erstellt werden, deren Transkripte jeweils vollständig ausgelesen und umfassend analysiert werden. Wenn alles umfassend erfasst ist, sollen alle Daten, Informationen, Erkenntnisse und Findings genutzt werden, um einen umfassenden und detaillierten Abschlussbericht zu den Prognosen für 2027 in diesen Themenbereichen zu erstellen.

**Antwort**

Ein kopierfertiger **Master-Prompt** für ein zweistufiges Deep Research: Rolle, Themen-Scope, Zeitrahmen, Phase 1 (10 Sprachräume, 50 Kanäle, 130 Videos, Bewertungsmatrix, Bericht 1) und Phase 2 (Top 25, Volltranskripte, Abschlussbericht 2027), dazu Qualitätsregeln gegen erfundene Inhalte. Außerdem drei Praxis-Hinweise, etwa zweistufig vorzugehen. → [`docs/MASTER-PROMPT.md`](docs/MASTER-PROMPT.md)

#### A2 – Phase 1 starten

**Prompt**

> Bitte Phase 1 des Prompts umfassend umsetzen.

**Antwort**

Gemini meldete, **keine Live-Suche** zur Verfügung zu haben, und erfand deshalb keine Videos. Geliefert wurden nur die Schritte 1.1 und 1.2: die 10 begründeten Sprachräume, ein vorläufiges Verzeichnis mit 50 Kanälen (Abonnentenzahlen und URLs als „Live-Verifikation offen“ markiert) und die Score-Formel 0,30·S + 0,25·V + 0,25·P + 0,20·I.

#### A3 – Fortsetzen

**Prompt**

> Bitte entsprechend dem Prompt sinnvoll, umfassend und detailliert fortsetzen.

**Antwort**

Wieder ohne Such-Kontingent. Stattdessen kamen Arbeitsgrundlagen: ein Länder- und Diskursraster, fünf Recherche-Pakete à 2 Sprachräume mit einem Paket-Prompt, eine Python-Pipeline (yt-dlp + youtube-transcript-api), ein Quotenmodell für die Top 25, ein Extraktionsblatt pro Transkript und ein Prüfkatalog für die Prognosen.

#### A4 – Empfehlungen umsetzen

**Prompt**

> Bitte den entsprechenden Prompt und die Empfehlung eigenständig und sinnvoll umsetzen.

**Antwort**

**Bericht 1** mit 130 Videos aus 10 Sprachräumen, als live verifiziert angegeben. Enthalten sind Scores, Kernaussagen, Regionenvergleich und Trend-Landkarte. Kanäle ohne passende Uploads wurden ersetzt. Am Ende stand ein Vorschlag für die Top-25-Auswahl mit der Bitte um Freigabe. → [`PHASE1.md`](PHASE1.md)

#### A5 – Phase 2 freigeben

**Prompt**

> Sehr valider Bericht, sehr valide Ergebnisse. Ja, bitte gemäß Prompt und wie empfohlen fortfahren.

**Antwort**

Der **Abschlussbericht „Technologie-Prognosen 2027“** aus 25 ausgewerteten Transkripten (25/25). Er enthält Makro-These, Top-10-Prognosen, Tiefenprognosen mit Eintrittswahrscheinlichkeiten in vier Bereichen, Konsens und Kontroversen, Roadmap Q1–Q4, Empfehlungen und Quellenverzeichnis. → [`REPORT.md`](REPORT.md)

### Teil B – Repo und Website mit Claude Code

Werkzeug: Claude Code (Claude Opus 5.5).

#### B1 – Repo und Website erstellen

**Prompt** (mit dem Abschlussbericht aus A5 als Anhang)

> Kannst du bitte folgende Daten als GitHub-Repo hochladen und als GitHub.io-HTML-Webseite übersichtlich und mit zusätzlichen Visualisierungen bereitstellen? Falls nötig, gerne eigenständig erweiterten Research mit so vielen Agenten wie möglich und sinnvoll zu Daten für die Webseiten-Generierung durchführen.

**Antwort**

Bericht als `REPORT.md` und strukturierte Daten in `data/`. Fünf Research-Agenten liefen parallel: zwei prüften die Metadaten der 25 Videos (alle existieren), zwei machten Faktenchecks zu 26 Kernaussagen (15 bestätigt, 9 teilweise, 2 nicht gefunden, 0 widerlegt), einer sammelte 9 Kontext-Zeitreihen (METR, CapEx, Micron, DRAM, PC/Smartphone, Humanoide). Daraus entstand die Website mit Chart.js, Hell- und Dunkelmodus und mobiler Ansicht, veröffentlicht als öffentliches Repo mit GitHub Pages.

#### B2 – Phase-1-Listen ergänzen

**Prompt** (mit Bericht 1 aus A4 als Anhang)

> Der Vollständigkeit halber hier noch die vollständigen Listen, aus denen die Auswahl getroffen wurde.

**Antwort**

Alle 130 Videos sind als `data/catalog.tsv` erfasst. Neu auf der Website: ein Katalog-Abschnitt mit Score-Verteilung, Reichweite gegen Qualität, Score je Sprachraum, Veröffentlichungen pro Monat und Bewertungsprofil, dazu eine durchsuchbare Tabelle. `PHASE1.md` wird aus den Daten generiert.

#### B3 – Promptweg dokumentieren

**Prompt** (mit dem Gemini-Verlauf als Anhang)

> Kannst du in die README des Repos den genauen Promptweg eintragen, den ich verwendet habe: die Prompts, die ich Gemini über die Website gemini.google.com mit dem Modell Neon High gegeben habe, sowie die Prompts, die ich dir zur Repo-Generierung gegeben habe, jeweils mit einer knappen Zusammenfassung der gegebenen Antwort? Bitte simpel und übersichtlich in der README darstellen und pushen.

**Antwort**

Dieser Abschnitt sowie [`docs/MASTER-PROMPT.md`](docs/MASTER-PROMPT.md) mit dem vollständigen Master-Prompt aus A1.

#### B4 – Prompts glätten und Layout anpassen

**Prompt**

> Kannst du meine Prompts in der README ein klein wenig auf Rechtschreibung und Satzbau korrigieren, ohne größere Veränderungen, und Prompt und gegebene Antwort untereinander statt nebeneinander anordnen?

**Antwort**

Prompts behutsam korrigiert und den Promptweg von Tabellen auf diese untereinander angeordnete Form umgestellt.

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
