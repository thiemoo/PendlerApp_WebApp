# Fahrtkosten-Tracker – Web-App

Was kostet Pendeln im Monat wirklich, wenn man mal mit dem Auto und mal mit dem Zug fährt?
Die App sammelt Tankbelege, Fahrten und den Preis des Deutschland-Tickets und vergleicht die
tatsächlichen Kosten mit „nur Auto“ und „nur Zug“.

Web-Version der Desktop-App [PendlerApp](https://github.com/thiemoo/PendlerApp) – HTML, CSS und JavaScript
ohne Build-Schritt. Daten liegen in **Firebase** (Cloud Firestore, Anmeldung mit E-Mail und Passwort) oder,
solange kein Firebase-Projekt eingetragen ist, nur im Browser.

## Funktionen

- **Tankbelege** – auch Teilfüllungen; genauer Verbrauch ab zwei Volltankungen, vorher Bordcomputer-Wert
- **Fahrten** – Auto oder Zug, mit Notiz und Häkchen für Privatfahrten
- **km-Stand** – bei Autofahrten einfach den Tachostand am Ende eintippen, die App rechnet die Strecke aus
- **Routenrechner** – km aus Stationen berechnen, z. B. Zuhause → Tankstelle → Hochschule
- **Bahnstrecke** – Bahn-km zwischen zwei Bahnhöfen aus dem Fahrplan
- **Auswertung** – Kosten pro Monat, €/km für Auto und Ticket, ab wann sich das Ticket lohnt

## Lokal starten

Unter Windows **`App starten.bat`** doppelklicken: startet einen kleinen Webserver und öffnet
<http://localhost:8000>. Zum Beenden das Fenster „Fahrtkosten-Tracker Server“ schließen.
Voraussetzung ist Python (<https://www.python.org>).

Oder von Hand:

```powershell
py -m http.server 8000 --directory public
```

`public/index.html` per Doppelklick zu öffnen funktioniert nicht: Von der Festplatte (`file://`) lädt der Browser
keine JavaScript-Module, und die Firebase-Anmeldung braucht eine Webadresse. In VS Code geht auch die Erweiterung „Live Server“ (Rechtsklick auf
`public/index.html` → „Open with Live Server“).

Tests der Rechenlogik: <http://localhost:8000/tests/>

Testmodus ohne Firebase: <http://localhost:8000/?lokal> – Daten bleiben im Browser, die Cloud-Daten werden nicht angefasst.

## km-Stand bei Autofahrten

Statt die Strecke einzutragen, reicht der Tachostand am Ende der Fahrt. Die Strecke ist dann
*neuer Stand − Stand am Ende der vorigen Fahrt*. Gibt es noch keine Fahrt mit km-Stand oder liegt ein Tankbeleg
an einem späteren Tag, rechnet die App vom Tankbeleg aus. Ein Tankbeleg vom selben Tag zählt nicht, weil
meist unterwegs getankt wird. Liegen dazwischen Autofahrten ohne km-Stand, zieht die App deren eingetragene km
ab – so ergeben alle Fahrten seit dem letzten Stand zusammen genau die Tacho-Differenz. Die Übersicht zeigt den
zuletzt eingetragenen Kilometerstand.

## Firebase einrichten

1. In der [Firebase-Konsole](https://console.firebase.google.com) ein Projekt anlegen.
2. **Authentication** → *Sign-in method* → **E-Mail-Adresse/Passwort** aktivieren.
3. **Firestore Database** → Datenbank erstellen (Standort z. B. `eur3`), im Produktionsmodus.
4. Unter **Firestore → Regeln** den Inhalt von [`firestore.rules`](firestore.rules) einfügen und veröffentlichen:
   jeder Benutzer sieht nur seine eigenen Daten.
5. **Projekteinstellungen** → *Meine Apps* → Web-App (`</>`) hinzufügen → die angezeigte `firebaseConfig`
   in [`public/js/firebase-config.js`](public/js/firebase-config.js) eintragen.
6. Seite neu laden → „Konto anlegen“.

Daten aus dem lokalen Modus mitnehmen: vorher unter *Einstellungen → Daten* „Sicherung herunterladen“,
nach der Anmeldung „Sicherung einspielen“.

### Datenaufbau in Firestore

Gleich nutzbar für eine spätere Android-App (Datum immer als Text `JJJJ-MM-TT`):

```
users/{uid}                    { einstellungen: { standardstreckeKm, fixkostenAutoEurMonat,
                                   verbrauchBordcomputerL100, spritpreisEurProLiter, ticketLaeuftSowieso } }
users/{uid}/tankbelege/{id}    { datum, betragEur, liter, kmStand, vollgetankt }
users/{uid}/fahrten/{id}       { datum, verkehrsmittel: "AUTO" | "ZUG", km, notiz, privat, erstellt,
                                 kmStand }   // kmStand: Tacho am Ende der Fahrt oder null
users/{uid}/ticketpreise/{id}  { gueltigAb, preisEur }
users/{uid}/orte/{id}          { name, adresse, lat, lon }
```

## Online stellen (Firebase Hosting)

Einmalig die [Firebase CLI](https://firebase.google.com/docs/cli) installieren, dann im Projektordner:

```powershell
firebase login
firebase use --add
firebase deploy
```

[`firebase.json`](firebase.json) veröffentlicht den Ordner `public` und die Firestore-Regeln.

## Daten

Für Routen- und Bahnstrecken werden die eingegebenen Orte an [OpenStreetMap](https://www.openstreetmap.org)
(Nominatim, OSRM) bzw. [Transitous](https://transitous.org) geschickt – kostenlos, ohne Konto.

## Aufbau

| Datei                         | Inhalt                                                                   |
|-------------------------------|--------------------------------------------------------------------------|
| `public/index.html`           | alle Ansichten und Dialoge                                               |
| `public/css/style.css`        | Aussehen, auch fürs Handy                                                |
| `public/js/rechner.js`        | Rechenlogik (Kostenrechner, Monatsauswertung, km-Stand-Prüfung)          |
| `public/js/speicher.js`       | Datenzugriff: Firestore oder localStorage                                |
| `public/js/dienste.js`        | OpenStreetMap (Ortssuche, Autostrecke) und Transitous (Bahnstrecke)      |
| `public/js/format.js`         | Zahlen, Beträge, Datum auf Deutsch                                       |
| `public/js/app.js`            | Oberfläche, Navigation, Anmeldung                                        |
| `public/js/firebase-config.js`| Zugangsdaten des Firebase-Projekts                                       |
| `public/tests/`               | Tests der Rechenlogik (im Browser öffnen)                                |
