// Formatierung und Eingabe-Parsing (wie Ui.java der Desktop-App).

const DE = 'de-DE';
const EURO = new Intl.NumberFormat(DE, { style: 'currency', currency: 'EUR' });
const MONATSNAMEN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September',
    'Oktober', 'November', 'Dezember'];

export function euro(betrag) {
    return EURO.format(betrag);
}

/** €/km mit drei Nachkommastellen, „–“ wenn unbekannt. */
export function euroProKm(wert) {
    if (wert === null || Number.isNaN(wert)) return '–';
    return zahl(wert, 3) + ' €/km';
}

export function zahl(wert, nachkomma) {
    return wert.toLocaleString(DE, { minimumFractionDigits: nachkomma, maximumFractionDigits: nachkomma });
}

export function km(wert) {
    return zahl(wert, wert === Math.round(wert) ? 0 : 1) + ' km';
}

export function prozent(anteil) {
    return zahl(anteil * 100, 0) + ' %';
}

/** „2026-11-04“ → „04.11.2026“ */
export function datum(d) {
    return `${d.slice(8, 10)}.${d.slice(5, 7)}.${d.slice(0, 4)}`;
}

/** „2026-11“ → „November 2026“ */
export function monat(m) {
    return `${MONATSNAMEN[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;
}

/** „2026-11“ → „11/26“ */
export function monatKurz(m) {
    return `${m.slice(5, 7)}/${m.slice(2, 4)}`;
}

/** Liest eine Zahl, Komma oder Punkt als Dezimaltrenner; wirft Error mit Feldname. */
export function zahlLesen(text, name) {
    let t = (text ?? '').trim().replaceAll(' ', '').replaceAll('€', '');
    if (t === '') throw new Error(name + ' fehlt');
    // "1.234,56" -> "1234.56", "12,5" -> "12.5", "12.5" -> "12.5"
    if (t.includes(',')) t = t.replaceAll('.', '').replace(',', '.');
    const n = Number(t);
    if (!Number.isFinite(n)) throw new Error(`${name}: „${text}“ ist keine Zahl`);
    return n;
}

/** Wie zahlLesen, aber ein leeres Feld zählt als 0 („nicht angegeben“). */
export function optionaleZahlLesen(text, name) {
    return (text ?? '').trim() === '' ? 0 : zahlLesen(text, name);
}

export function ganzzahlLesen(text, name) {
    const n = zahlLesen(text, name);
    if (!Number.isInteger(n)) throw new Error(name + ' muss eine ganze Zahl sein');
    return n;
}

/** Zahl für ein Eingabefeld, ohne Tausenderpunkte (z. B. „72,40“). */
export function eingabe(wert, nachkomma) {
    return wert.toLocaleString(DE, { minimumFractionDigits: nachkomma, maximumFractionDigits: nachkomma, useGrouping: false });
}

/** Für HTML-Ausgabe: Sonderzeichen maskieren. */
export function html(text) {
    return String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
