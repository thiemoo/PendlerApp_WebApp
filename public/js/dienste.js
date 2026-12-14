// Online-Dienste ohne Konto und API-Schlüssel (wie OsmRoutendienst und TransitousBahndienst in Java):
//  - Ortssuche: Nominatim (OpenStreetMap). Regeln: höchstens eine Anfrage pro Sekunde, keine Suche beim Tippen.
//  - Autostrecke: OSRM-Demoserver.
//  - Bahnstrecke: Transitous (freier Fahrplandienst); km aus dem Streckenverlauf, Fußwege zählen nicht.
// Alle Antworten werden im Speicher gemerkt, damit dieselbe Suche nicht zweimal rausgeht.

import { nachEntfernung, polylineLaengeKm } from './rechner.js';

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const OSRM = 'https://router.project-osrm.org/route/v1/driving/';
const TRANSITOUS = 'https://api.transitous.org/api/v1/';
/** Suchradius um die vorherige Station, damit „Rewe“ den Markt in der Nähe findet (ca. ±30 km). */
const UMKREIS_GRAD = 0.3;
const MIN_ABSTAND_MS = 1100;

const cache = new Map();
const letzteAnfrage = { nominatim: 0, transitous: 0 };
let warteschlange = Promise.resolve();

const pause = ms => new Promise(r => setTimeout(r, ms));

/** Holt JSON; Anfragen an denselben Dienst laufen nacheinander mit mindestens 1,1 s Abstand. */
function abrufen(url, dienst, name) {
    if (cache.has(url)) return Promise.resolve(cache.get(url));
    const auftrag = warteschlange.then(async () => {
        if (cache.has(url)) return cache.get(url);
        if (dienst) {
            const warten = letzteAnfrage[dienst] + MIN_ABSTAND_MS - Date.now();
            if (warten > 0) await pause(warten);
            letzteAnfrage[dienst] = Date.now();
        }
        let antwort;
        try {
            antwort = await fetch(url, { signal: AbortSignal.timeout(30_000) });
        } catch {
            throw new Error(`${name} nicht erreichbar – besteht eine Internetverbindung?`);
        }
        if (antwort.status === 429) throw new Error(`${name} ist gerade überlastet – bitte kurz warten.`);
        if (!antwort.ok) throw new Error(`${name} antwortet mit Fehler ${antwort.status}`);
        const json = await antwort.json();
        cache.set(url, json);
        return json;
    });
    warteschlange = auftrag.catch(() => {});
    return auftrag;
}

const f6 = x => x.toFixed(6);

// ---------- Routen (Auto) ----------

/**
 * Sucht Orte zu einer Eingabe (Adresse oder Name wie „Shell“). Mit `naheBei` werden Treffer in der Umgebung
 * bevorzugt und nach Entfernung sortiert. Liefert [{beschreibung, koordinate: {lat, lon}}].
 */
export async function sucheOrt(eingabe, naheBei) {
    const text = (eingabe ?? '').trim();
    if (!text) return [];
    let treffer = [];
    if (naheBei) {
        // Erst im Umkreis suchen, sonst überall (z. B. bei einer vollständigen Adresse weiter weg)
        const box = [naheBei.lon - UMKREIS_GRAD, naheBei.lat + UMKREIS_GRAD, naheBei.lon + UMKREIS_GRAD, naheBei.lat - UMKREIS_GRAD]
            .map(x => x.toFixed(5)).join(',');
        treffer = await nominatim(text, `&viewbox=${box}&bounded=1`);
    }
    if (treffer.length === 0) treffer = await nominatim(text, '');
    return nachEntfernung(treffer, naheBei);
}

async function nominatim(text, zusatz) {
    // limit=10: genug Auswahl, damit beim Sortieren nach Entfernung wirklich der nächste Markt dabei ist
    const url = `${NOMINATIM}?format=jsonv2&limit=10&accept-language=de&q=${encodeURIComponent(text)}${zusatz}`;
    const json = await abrufen(url, 'nominatim', 'Kartendienst');
    return json.map(n => ({ beschreibung: n.display_name, koordinate: { lat: Number(n.lat), lon: Number(n.lon) } }));
}

/** Fahrstrecke mit dem Auto über alle Punkte: { gesamtKm, abschnitteKm: [Station i → i+1] }. */
export async function route(punkte) {
    if (punkte.length < 2) throw new Error('Mindestens zwei Stationen nötig');
    const koordinaten = punkte.map(k => `${f6(k.lon)},${f6(k.lat)}`).join(';');
    const json = await abrufen(`${OSRM}${koordinaten}?overview=false`, null, 'Kartendienst');
    if (json.code !== 'Ok') throw new Error(`Keine Strecke gefunden (${json.message ?? json.code})`);
    const r = json.routes[0];
    return { gesamtKm: r.distance / 1000, abschnitteKm: r.legs.map(l => l.distance / 1000) };
}

// ---------- Bahn ----------

/** Sucht Haltestellen zu einem Namen, z. B. „Landshut Hbf“: [{id, name, koordinate}]. Nur echte Haltestellen. */
export async function sucheHaltestelle(name) {
    const text = (name ?? '').trim();
    if (!text) return [];
    const json = await abrufen(`${TRANSITOUS}geocode?language=de&text=${encodeURIComponent(text)}`, 'transitous', 'Fahrplandienst');
    return json.filter(n => n.type === 'STOP').map(n => ({ id: n.id, name: n.name, koordinate: { lat: n.lat, lon: n.lon } }));
}

/** Km einer typischen Verbindung: { km, abschnitte: [{linie, von, nach, km}] }. */
export async function bahnstrecke(von, nach) {
    const url = `${TRANSITOUS}plan?numItineraries=1&fromPlace=${encodeURIComponent(von.id)}&toPlace=${encodeURIComponent(nach.id)}`
        + `&time=${encodeURIComponent(typischeAbfahrt())}`;
    return leseStrecke(await abrufen(url, 'transitous', 'Fahrplandienst'));
}

export function leseStrecke(json) {
    const verbindung = json.itineraries?.[0];
    if (!verbindung) throw new Error('Keine Verbindung zwischen diesen Haltestellen gefunden.');
    const abschnitte = [];
    let summe = 0;
    for (const leg of verbindung.legs ?? []) {
        if (['WALK', 'BIKE', 'CAR'].includes(leg.mode)) continue;
        const km = polylineLaengeKm(leg.legGeometry?.points ?? '', leg.legGeometry?.precision ?? 6);
        abschnitte.push({ linie: leg.displayName ?? leg.routeShortName ?? leg.mode, von: leg.from?.name ?? '', nach: leg.to?.name ?? '', km });
        summe += km;
    }
    if (abschnitte.length === 0) throw new Error('Die gefundene Verbindung enthält keine Zugfahrt (nur Fußweg).');
    return { km: summe, abschnitte };
}

/** Nächster Werktag, 7:30 Uhr deutscher Zeit – dann fahren die üblichen Pendlerzüge. Als ISO-Zeit mit Versatz. */
export function typischeAbfahrt(jetzt = new Date()) {
    const tag = new Date(Date.UTC(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + 1, 12));
    while (tag.getUTCDay() === 0 || tag.getUTCDay() === 6) tag.setUTCDate(tag.getUTCDate() + 1);
    // Versatz von Europe/Berlin an diesem Tag, z. B. „GMT+01:00“
    const teil = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', timeZoneName: 'longOffset' })
        .formatToParts(tag).find(p => p.type === 'timeZoneName').value;
    const versatz = teil === 'GMT' ? '+00:00' : teil.slice(3);
    return `${tag.toISOString().slice(0, 10)}T07:30:00${versatz}`;
}
