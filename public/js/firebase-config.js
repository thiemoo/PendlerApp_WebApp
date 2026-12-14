// Firebase-Zugangsdaten des eigenen Projekts.
//
// Zu finden in der Firebase-Konsole: Projekteinstellungen → Allgemein → „Meine Apps“ → Web-App (</>) → „Konfiguration“.
// Diese Werte sind nicht geheim (sie stehen in jeder Firebase-Web-App im Browser); geschützt werden die Daten
// durch die Sicherheitsregeln in `firestore.rules` und die Anmeldung.
//
// Solange `apiKey` leer ist, läuft die App im lokalen Modus: alles bleibt im Browser (localStorage).

export const firebaseConfig = {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
};
