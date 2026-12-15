# Fahrtkosten-Tracker

Was kostet mich das Pendeln im Monat wirklich – mal mit dem Auto, mal mit dem Zug?

Du trägst deine Fahrten und Tankbelege ein, die App rechnet aus, was dich jeder Monat gekostet hat,
und vergleicht das mit „nur Auto“ und „nur Zug“. So siehst du, ob sich das Deutschland-Ticket für dich lohnt.

## Starten

Im Ordner auf **`App starten.bat`** doppelklicken. Die App öffnet sich im Browser.

Beim ersten Mal **„Konto anlegen“** mit E-Mail und Passwort. Mit demselben Konto siehst du deine Daten
auf jedem Gerät. Zum Beenden das kleine Fenster „Fahrtkosten-Tracker Server“ schließen.

> Voraussetzung ist [Python](https://www.python.org). Die Datei `index.html` direkt zu öffnen funktioniert nicht.

## So benutzt du die App

1. **Einstellungen** – einmalig den Preis deines Tickets und deine übliche Pendelstrecke eintragen.
2. **Fahrt** – nach jeder Fahrt Auto oder Zug wählen. Beim Auto einfach den **Kilometerstand vom Tacho**
   eintippen, die App rechnet die Strecke selbst aus.
3. **Tankbeleg** – beim Tanken Betrag, Liter und Kilometerstand eintragen. Daraus ergibt sich, was dich ein
   Kilometer mit dem Auto kostet.
4. **Übersicht** und **Auswertung** – hier siehst du deine Kosten pro Monat und ab wie vielen Zugfahrten
   sich das Ticket lohnt.

Fahrten, die nichts mit dem Pendeln zu tun haben (Ausflug, Einkaufen), als **Privatfahrt** markieren –
sie werden getrennt gezeigt.

## Gut zu wissen

- **Strecke ausrechnen lassen:** Statt Kilometerstand kannst du auch eine Route eingeben
  (z. B. Zuhause → Tankstelle → Hochschule) oder bei Zugfahrten Start- und Zielbahnhof.
- **Verbrauch:** Wenn du zweimal vollgetankt hast, rechnet die App den Verbrauch aus deinen Tankbelegen aus.
  Steht in den Einstellungen auch der Wert vom Bordcomputer, zeigt sie die Autokosten als Spanne:
  vom einen bis zum anderen Verbrauch.
- **Sicherung:** Unter *Einstellungen → Daten* kannst du alle Daten als Datei herunterladen und wieder einspielen.
- **Datenschutz:** Deine Daten sind nur mit deinem Konto sichtbar. Für Routen und Bahnstrecken werden die
  eingegebenen Orte an [OpenStreetMap](https://www.openstreetmap.org) bzw. [Transitous](https://transitous.org)
  geschickt.

---

Für Entwickler: Aufbau, Einrichtung von Firebase und Veröffentlichung stehen in [ENTWICKLUNG.md](ENTWICKLUNG.md).
