// Firebase-Zugangsdaten des eigenen Projekts.
//
// Zu finden in der Firebase-Konsole: Projekteinstellungen → Allgemein → „Meine Apps“ → Web-App (</>) → „Konfiguration“.
// Diese Werte sind nicht geheim (sie stehen in jeder Firebase-Web-App im Browser); geschützt werden die Daten
// durch die Sicherheitsregeln in `firestore.rules` und die Anmeldung.
//
// Solange `apiKey` leer ist, läuft die App im lokalen Modus: alles bleibt im Browser (localStorage).

export const firebaseConfig = {
    apiKey: 'AIzaSyDY9f1aCssqmWw9Qwg9rILzFLa6SuJP3go',
    authDomain: 'pendlerapp-webapp-55209.firebaseapp.com',
    projectId: 'pendlerapp-webapp-55209',
    storageBucket: 'pendlerapp-webapp-55209.firebasestorage.app',
    messagingSenderId: '976950543435',
    appId: '1:976950543435:web:67218215dcc2cbe5f979ce',
    measurementId: 'G-XYR4Y1JZK8',
};
