# CCTV Simulator Control Room — Design Brainstorm

## Ansatz 1

**Theme Name:** Leitstelle 1984

**Very Brief Intro:** Eine sachliche, analoge Sicherheitsleitstelle mit phosphorgrünen Monitor-Akzenten, gedämpften Flächen und der Dichte eines echten Kontrollraums. Funktion vor Show, aber mit viel Atmosphäre.

**Probability:** 0.047

## Ansatz 2

**Theme Name:** Field Ops Console

**Very Brief Intro:** Eine robuste, helle Einsatzoberfläche mit Papier-/Kartenanmutung, markanten Statusfarben und modularen Werkzeugen für Techniker im Außendienst. Mehr „Operations Manual“ als Hacker-Interface.

**Probability:** 0.083

## Ansatz 3

**Theme Name:** Watchfloor / Chosen

**Very Brief Intro:** Eine ruhige, dunkle Multi-View-Leitstelle mit warmem Graphit, kühlem Rauchblau und einem einzigen gelbgrünen Signalton. Präzise, glaubwürdig und auf schnelle Entscheidungen statt Cyberpunk-Effekte ausgelegt.

**Probability:** 0.019

## Gewählter Ansatz: Watchfloor

### Design Movement

**Contemporary control-room minimalism** trifft auf **Swiss International Typographic Style**: klare Achsen, nüchterne Informationshierarchie, sichtbare Zustände und keine dekorativen Spielereien ohne Funktion.

### Core Principles

1. **Signal vor Ornament:** Aktive Kamera, Aufnahme und Verbindungsstatus müssen in weniger als einer Sekunde erfassbar sein.
2. **Physische Bedienlogik:** Pan/Tilt, Zoom, Wiedergabe und Vollbild verhalten sich wie echte Kontrollgeräte, nicht wie abstrakte Gaming-Controls.
3. **Kontext bleibt sichtbar:** Standort, Kameraname, Zeitstempel und Stream-Qualität begleiten jedes Bild.
4. **Ruhige Dichte:** Viele Funktionen dürfen gleichzeitig verfügbar sein, aber nur eine visuelle Ebene zieht den Fokus.

### Color Philosophy

Die Oberfläche lebt auf **warmen Graphitflächen** statt auf reinem Schwarz, damit Monitore, Karten und Bedienelemente wie echte Hardware in einem abgedunkelten Raum wirken. **Rauchblau** steht für Infrastruktur und Navigation, **Signal-Limette** ausschließlich für Zustände, die Aufmerksamkeit oder Aktivität verdienen. Rot bleibt für Warnungen und Aufnahmestatus reserviert. Keine violetten Verläufe, kein Neon-Glow.

### Layout Paradigm

Ein **asymmetrisches Leitstellen-Deck**: links eine schmale, persistente Kameraliste mit Live-Status; in der Mitte die große aktive Ansicht; rechts ein vertikales Bedienrack mit PTZ, Wiedergabe und Kamera-Details. Unter dem Bild liegt eine Timeline, die wie ein physischer Jog-/Scrub-Bereich gelesen wird. Auf kleinen Screens wird die rechte Seite unter die Ansicht verschoben, die Kameraliste bleibt als kompakte Rail erhalten.

### Signature Elements

- Eine vertikale **Signal-Limetten-Linie** markiert die aktive Kamera und wandert bei Auswahl weich mit.
- **Hardware-Nieten** und feine Panel-Fugen strukturieren die Bedienelemente, ohne sie mit Kartenrundungen zu überladen.
- Ein dezentes **Timecode-/Frame-Overlay** im Videobild macht die Simulation glaubwürdig.

### Interaction Philosophy

Interaktionen bestätigen sich über Zustand, nicht über Show: Auswahl setzt einen klaren Fokusrahmen, PTZ-Bewegungen reagieren sofort auf Drücken/Halten, Zoom bleibt über Prozent und Slider nachvollziehbar, Play/Pause zeigt eindeutig den aktuellen Zustand. Keyboard-Shortcuts sind sichtbar, aber niemals Voraussetzung.

### Animation

Nur transform- und opacity-basierte Bewegungen. Kameralisteneinträge treten mit 30 ms Staffelung ein; Auswahlmarker gleitet in 180 ms; Bedienelemente reagieren auf active mit einem leichten Scale-down; Statuswechsel erhalten einen kurzen, gedämpften Pulse statt eines dauerhaften Glühens. Das Videobild selbst bleibt ruhig. Bei `prefers-reduced-motion` werden Übergänge auf sofortige Zustandswechsel reduziert.

### Typography System

**Space Grotesk** für Seitentitel, Kameranamen und primäre UI-Hierarchie; **IBM Plex Mono** für IDs, Zeitcodes, technische Parameter und Messwerte. Große Zahlen maximal semibold, Labels in kompakter Versalschreibweise mit leichtem Tracking. Keine Inter-Schrift.

### Brand Essence

**Eine glaubwürdige virtuelle Leitstelle für Menschen, die mehrere Orte gleichzeitig im Blick behalten müssen — ohne Hacker-Ästhetik, ohne Spielerei, mit echter Bedienlogik.**

Persönlichkeit: **präzise, ruhig, wachsam**.

### Brand Voice

Headlines und CTAs klingen wie klare Operator-Anweisungen: kurz, aktiv, unaufgeregt. Microcopy benennt Zustand und Konsequenz, statt Marketing zu spielen.

Beispielzeilen:

- **„Vier Standorte. Ein Lagebild.“**
- **„Kamera übernehmen“**

### Wordmark & Logo

Das Mark ist ein reduziertes **Okular aus zwei versetzten Winkelsegmenten**, dessen innere Aussparung wie ein Kamera-Sensor wirkt. Es steht neben dem Wortmarken-Set „WATCHFLOOR“ in Space Grotesk, aber das Zeichen funktioniert auch allein als Favicon und aktive Statusmarke.

### Signature Brand Color

**Signal-Limette `#C7F36B`** — nicht als Flächenfarbe, sondern als seltenes, sofort erkennbares Betriebssignal für Live, aktiv, verbunden und fokussiert.

## Produkt- und Interaktionsumfang

- Vier vorkonfigurierte Demo-Kameras an unterschiedlichen Orten; neue Kameras können über „Kamera hinzufügen“ ergänzt werden.
- Klick auf eine Kamera öffnet den Live-Stream in der großen Ansicht und übernimmt den Standortkontext.
- Pan links/rechts, Tilt oben/unten, Zoom in/out und Reset bewegen eine simulierte Kameraansicht unmittelbar.
- Wiedergabe pausieren/fortsetzen, Fortschrittsposition scrubbing, 10-Sekunden-Schritte und Clip-Marker simulieren Video-Review.
- Aufnahme-Toggle, Vollbild-Button, Screenshot-Aktion und Clip-Export werden als bedienbare Controls umgesetzt; lokale Speicherung hält Kamera- und UI-Zustände im Browser.
- Filter, Suche, Standort- und Statuszusammenfassung helfen beim Verwalten mehrerer Feeds.

## Technische Leitplanken

Die Umsetzung bleibt frontend-only als React-19/Vite-Projekt auf dem bereitgestellten Web-Scaffold. Demo-Streams verwenden externe, lizenzfreie Videodateien mit authentischen Overlays; Kamera- und UI-Zustände werden in `localStorage` persistiert. Die Oberfläche wird als eine echte Single-Page-Control-Room-Ansicht umgesetzt, nicht als statische Marketingseite.
