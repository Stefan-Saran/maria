/**
 * ============================================================================
 * ZENTRALE WEBSITE-KONFIGURATION (js/site-config.js)
 * ============================================================================
 * Hier können alle persönlichen Daten, Texte, Erfahrungen, Zeiten, Ortsteile
 * und Formular-Einstellungen in wenigen Minuten angepasst werden – ganz ohne
 * HTML-Dateien zu bearbeiten.
 *
 * WICHTIGER JUGENDSCHUTZ-HINWEIS:
 * Bitte veröffentlichen Sie hier KEINE private Handynummer, KEINE genaue
 * Wohnadresse und KEINEN privaten Schulstundenplan der 14-jährigen Person.
 * Alle Kontaktwege laufen transparent über die Erziehungsberechtigten.
 */

window.SITE_CONFIG = {
  // --------------------------------------------------------------------------
  // 1. PERSÖNLICHE ANGABEN & ANREDE
  // --------------------------------------------------------------------------
  person: {
    // Vorname der babysittenden Person (z. B. "Mia" oder "Lukas")
    vorname: '[VORNAME]',
    // Alter (wird in Texten verwendet)
    alter: 14,
    // Rolle: 'Babysitterin' oder 'Babysitter'
    rolle: 'Babysitterin',
    // Ort (Standard: Oschersleben (Bode))
    ort: 'Oschersleben (Bode)',
    // Anrede auf der Website: 'sie' (Standard, respektvoll für Eltern) oder 'du'
    anrede: 'sie',
  },

  // --------------------------------------------------------------------------
  // 2. MARKENNAME & HERO-BEREICH
  // --------------------------------------------------------------------------
  brand: {
    // Wortmarke im Header (nutzt automatisch {{vorname}})
    wordmark: '{{vorname}} babysittet',
    // Vollständiger Seitentitel für Browser-Tab & Footer
    fullTitle: '{{vorname}} babysittet · Oschersleben (Bode)',
    // Kurzer Orts-Hinweis über der Hauptüberschrift
    locationLabel: 'Oschersleben (Bode) & Umgebung',
    // Hauptüberschrift (H1) – passt sich automatisch an 'sie' / 'du' an
    heroTitleSie: 'Entspannte Nachmittage für Sie – fröhliche Spielzeit für Ihr Kind',
    heroTitleDu: 'Entspannte Nachmittage für dich – fröhliche Spielzeit für dein Kind',
    // Slogan / Kurzbeschreibung unter der H1
    heroLeadSie:
      'Hallo, ich bin {{vorname}} ({{alter}} Jahre) aus {{ort}}. Ich unterstütze Familien in der Nachbarschaft mit zuverlässiger, liebevoller Nachmittagsbetreuung – immer transparent begleitet von meinen Eltern.',
    heroLeadDu:
      'Hallo, ich bin {{vorname}} ({{alter}} Jahre) aus {{ort}}. Ich unterstütze Familien in der Nachbarschaft mit zuverlässiger, liebevoller Nachmittagsbetreuung – immer transparent begleitet von meinen Eltern.',
  },

  // --------------------------------------------------------------------------
  // 3. OPTIONALER FOTO-SLOT (STANDARDMÄSSIG DEAKTIVIERT)
  // --------------------------------------------------------------------------
  // Sobald Sie später ein echtes, freigegebenes Foto (z. B. Detailfoto von
  // Kinderbüchern/Bastelsachen oder ein freigegebenes Portrait) einbinden
  // möchten, legen Sie die Datei in den Ordner "assets/" und setzen
  // enabled auf true.
  heroPhoto: {
    enabled: false,
    src: 'assets/mein-foto.jpg',
    alt: 'Persönlicher Einblick zur Kinderbetreuung in Oschersleben (Bode)',
    caption: 'Persönliche Nachmittagsbetreuung in Oschersleben (Bode)',
  },

  // --------------------------------------------------------------------------
  // 4. ÜBER MICH & BESTÄTIGTE ERFAHRUNGEN / KURSE
  // --------------------------------------------------------------------------
  about: {
    intro:
      'Ich bin {{alter}} Jahre alt, gehe in Oschersleben zur Schule und verbringe sehr gern Zeit mit jüngeren Kindern. Mir ist es wichtig, dass sich Ihr Kind wohlfühlt, gut beschäftigt ist und Sie sich ganz auf Ihre Erledigungen oder eine kleine Auszeit konzentrieren können.',
    introDu:
      'Ich bin {{alter}} Jahre alt, gehe in Oschersleben zur Schule und verbringe sehr gern Zeit mit jüngeren Kindern. Mir ist es wichtig, dass sich dein Kind wohlfühlt, gut beschäftigt ist und du dich ganz auf deine Erledigungen oder eine kleine Auszeit konzentrieren kannst.',
    personality: [
      'Geduldig, aufmerksam und zuverlässig',
      'Kreativ beim Malen, Basteln und Vorlesen',
      'Freude an Brettspielen und Bewegung an der frischen Luft',
      'Klare, ehrliche Kommunikation gemeinsam mit meinen Eltern',
    ],
    // WICHTIG: Zeigen Sie NUR wirklich bestätigte Erfahrungen und Kurse an!
    // Unbestätigte Kurse bleiben standardmäßig auf enabled: false (ausgeblendet).
    credentials: [
      {
        id: 'familie',
        enabled: true,
        title: 'Erfahrung im Familien- und Bekanntenkreis',
        detail:
          'Regelmäßige, liebevolle Beschäftigung und Betreuung jüngerer Geschwister bzw. Kinder im familiären Umfeld.',
      },
      {
        id: 'babysitterkurs',
        enabled: false,
        title: 'Babysitter-Kurs / Babysitter-Führerschein',
        detail:
          'Abgeschlossener Kurs mit Grundlagen zu Spielideen, Sicherheit und altersgerechter Betreuung (Nachweis beim Kennenlernen einsehbar).',
      },
      {
        id: 'erstehilfe',
        enabled: false,
        title: 'Erste-Hilfe-Kurs',
        detail:
          'Teilnahme an einem Erste-Hilfe-Grundkurs (Nachweis beim Kennenlernen einsehbar).',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // 5. ALTERSGRUPPE, LEISTUNGEN & KLARE ABGRENZUNG
  // --------------------------------------------------------------------------
  care: {
    // Geeignete Altersgruppe der Kinder
    ageGroup: 'Kinder von 3 bis 10 Jahren',
    // Klare Abgrenzung (Trust-Signal für Eltern)
    boundariesNote:
      'Keine Säuglingspflege (unter 3 Jahren), keine medizinische oder pflegerische Versorgung und keine Fahrten mit eigenem Fahrzeug. Bei Krankheit des Kindes bleibt die Betreuung in Elternhand.',
  },

  // --------------------------------------------------------------------------
  // 6. VERFÜGBARKEIT (JArbSchG-KONFORM), EINSATZGEBIET & VERGÜTUNG
  // --------------------------------------------------------------------------
  availability: {
    // Gesetzeskonformer Rahmen für 14-Jährige (§ 5 Abs. 3 JArbSchG & KindArbSchV)
    // Bitte KEINE privaten Stundenpläne veröffentlichen!
    timeWindow: 'Werktags nachmittags zwischen 14:30 und 18:00 Uhr',
    maxDuration: 'Maximal 2 Stunden pro Tag (gemäß Jugendarbeitsschutzgesetz)',
    note: 'Kein Einsatz vor oder während des Schulunterrichts und keine späten Abend- oder Nachteinsätze. Konkrete Tage werden individuell mit den Eltern abgesprochen.',
    // Einsatzgebiet (keine private Hausadresse!)
    areas: [
      'Oschersleben (Bode) Kernstadt',
      'Hornhausen',
      'Andersleben',
      'Neindorf',
      'Hadmersleben',
      'Groß Germersleben (nach Absprache)',
    ],
    wayHomeNote:
      'Ein sicherer Heimweg (fußläufig in Oschersleben oder Abholung durch meine Eltern) wird vorab immer gemeinsam vereinbart.',
    // Vergütung:
    // Lassen Sie hourlyRate leer (''), um "Nach gemeinsamer Absprache" anzuzeigen.
    // Wenn Sie später einen Richtwert angeben möchten, tragen Sie z. B. "10 € / Stunde" ein.
    hourlyRate: '',
    hourlyRateFallback: 'Nach gemeinsamer Absprache',
    hourlyRateNote:
      'Unverbindliche Orientierung besprechen wir transparent im kostenlosen Kennenlerngespräch.',
  },

  // --------------------------------------------------------------------------
  // 7. ELTERN-KONTAKT & FORMULAR-MODUS
  // --------------------------------------------------------------------------
  contact: {
    // E-Mail-Adresse eines Elternteils / Erziehungsberechtigten
    parentEmail: 'eltern-kontakt@beispiel.de',
    // Betreff-Präfix für eingehende Anfragen
    subjectPrefix: 'Babysitting-Anfrage Oschersleben',
    // Formular-Versandmodus:
    //   'mailto'    -> Funktioniert sofort ohne Server (öffnet E-Mail-Programm mit fertiger Nachricht)
    //   'web3forms' -> Sendet direkt über https://web3forms.com (benötigt kostenlosen Access Key)
    formMode: 'mailto',
    // Nur erforderlich, wenn formMode auf 'web3forms' gestellt wird:
    web3formsAccessKey: '[HIER-WEB3FORMS-ACCESS-KEY-EINTRAGEN]',
  },

  // --------------------------------------------------------------------------
  // 8. RECHTLICHE PLATZHALTER (IMPRESSUM § 5 DDG & DATENSCHUTZ DSGVO)
  // --------------------------------------------------------------------------
  // Bitte vor dem Online-Gang vollständig mit den Daten der Erziehungsberechtigten ausfüllen.
  legal: {
    guardianName: '[VOR- UND NACHNAME ERZIEHUNGSBERECHTIGTER]',
    streetAddress: '[STRASSE UND HAUSNUMMER – LADUNGSFÄHIGE ANSCHRIFT]',
    cityZip: '39387 Oschersleben (Bode)',
    country: 'Deutschland',
    phone: '[OPTIONAL: TELEFONNUMMER DER ELTERN ODER HINWEIS AUF SCHNELLE E-MAIL-ANTWORT]',
    hostingProvider: '[NAME DES HOSTING-ANBIETERS, Z. B. CLOUDFLARE PAGES / NETLIFY]',
    lastUpdated: 'Stand: 2026',
  },

  // --------------------------------------------------------------------------
  // 9. DRUCKBARER A5-FLYER (flyer-a5.html)
  // --------------------------------------------------------------------------
  flyer: {
    // Website-Adresse für den A5-Flyer (nach Veröffentlichung hier eintragen)
    websiteUrl: '[IHRE-WEBSITE-URL.DE]',
    // Optional: Pfad zu einem selbst erzeugten QR-Code (z. B. 'assets/qr-code.svg'),
    // sonst wird automatisch der saubere QR-Code-Platzhalter angezeigt.
    qrCodeSrc: '',
  },
};

if (typeof globalThis !== 'undefined') {
  globalThis.SITE_CONFIG = window.SITE_CONFIG;
}
