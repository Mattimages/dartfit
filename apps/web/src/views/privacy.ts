import { h } from '../h';
import { getLang } from '../i18n';

/** Plain-language privacy notice. The final text needs review by a Dutch privacy lawyer before launch. */
const COPY = {
  nl: {
    title: 'Privacy',
    draft: 'Concepttekst: wordt voor de lancering juridisch gecontroleerd.',
    blocks: [
      [
        'Wat blijft op je telefoon',
        'Het camerabeeld, en ook een foto die je kiest. Handherkenning draait in je browser; er gaat nooit een foto of video naar ons of naar iemand anders.',
      ],
      [
        'Wat we bewaren',
        'Je handmaten in millimeters en je antwoorden, om je fit te berekenen, en op welke winkellinks er geklikt wordt. Zonder account is je fit alleen bereikbaar via de unieke link. Met een account bewaren we ook je e-mailadres, je fits met de naam die je ze gaf, je toestemmingen (met datum en de tekst die je zag) en een kopie van de mails die we je sturen.',
      ],
      [
        'Waarom',
        'Om je fit te berekenen en te tonen (uitvoering van wat je vraagt). Mails over nieuwe darts krijg je alleen met je aparte toestemming, die je met één klik intrekt.',
      ],
      [
        'Wie het verwerkt',
        'Onze hosting en onze database in de EU en, als we je mailen, onze e-mailprovider. Zoals bij elke website ziet de hosting je IP-adres; wij bewaren het niet en leiden er alleen je land uit af, zodat je winkels ziet die bij jou bezorgen.',
      ],
      [
        'Hoe lang',
        'Fits zonder account en kopieën van onze mails: 90 dagen. Accounts die 24 maanden niet gebruikt zijn: verwijderd. Je kunt alles zelf downloaden of verwijderen onder Mijn fits.',
      ],
      [
        'Anonieme maten',
        'Van elke fit bewaren we los een anonieme regel: je handmaten in hele millimeters, lengte, je antwoorden over hoe je gooit, land, maand en de uitgerekende ideale dart. Zonder account, zonder link naar je fit, zonder tijdstip en zonder beeld. Zo maken we de meting en het advies beter.',
      ],
      [
        'Cookies',
        'Alleen een inlogcookie als je een account gebruikt. Je taal, je land en de fits van dit toestel onthoudt je browser zelf, die blijven dus bij jou. Er zijn geen advertentie- of trackingcookies.',
      ],
      [
        'Bezoekersstatistieken',
        'We tellen paginabezoeken met Vercel Web Analytics: zonder cookies, zonder je IP-adres op te slaan en alleen als totalen. We zien welk soort pagina er bekeken wordt en hoe ver de scan komt, nooit je maten of je fit-nummer.',
      ],
      ['Leeftijd', 'Accounts en mails vanaf 16 jaar. Een fit maken kan zonder account.'],
      [
        'Winkellinks',
        'Koop je via een link, dan kan DartFit een commissie krijgen. Dat telt nooit mee in de ranglijst.',
      ],
    ],
  },
  en: {
    title: 'Privacy',
    draft: 'Draft text: to be reviewed by a lawyer before launch.',
    blocks: [
      [
        'What stays on your phone',
        'The camera image, and a photo if you choose one. Hand recognition runs in your browser; no photo or video is ever sent to us or anyone else.',
      ],
      [
        'What we keep',
        'Your hand measurements in millimetres and your answers, to work out your fit, and which shop links get clicked. Without an account, your fit is reachable only through its unique link. With an account we also keep your email address, your fits with the names you gave them, your consents (with the date and the wording you saw) and a copy of the emails we send you.',
      ],
      [
        'Why',
        'To work out and show your fit (doing what you asked). You only get emails about new darts with your separate consent, which you can withdraw in one click.',
      ],
      [
        'Who processes it',
        'Our hosting and our database in the EU and, when we email you, our email provider. As with every website, the hosting sees your IP address; we don’t store it and only derive your country from it, so you see shops that deliver to you.',
      ],
      [
        'How long',
        'Fits without an account and copies of our emails: 90 days. Accounts unused for 24 months: deleted. You can download or delete everything yourself under My fits.',
      ],
      [
        'Anonymous measurements',
        'From every fit we also keep one anonymous line: your hand sizes in whole millimetres, height, your answers about how you throw, country, month and the calculated ideal dart. No account, no link to your fit, no time of day and no image. It helps us make the measuring and the advice better.',
      ],
      [
        'Cookies',
        'Only a sign-in cookie if you use an account. Your browser itself remembers your language, your country and the fits made on this device, so those stay with you. There are no advertising or tracking cookies.',
      ],
      [
        'Visitor statistics',
        'We count page views with Vercel Web Analytics: no cookies, no stored IP address, only totals. We see which kind of page is viewed and how far the scan gets, never your measurements or your fit number.',
      ],
      ['Age', 'Accounts and emails from 16. Making a fit needs no account.'],
      [
        'Shop links',
        'If you buy through a link, DartFit may earn a commission. It never counts in the ranking.',
      ],
    ],
  },
  de: {
    title: 'Datenschutz',
    draft: 'Entwurf: Der Text wird vor dem Start juristisch geprüft.',
    blocks: [
      [
        'Was auf deinem Handy bleibt',
        'Das Kamerabild und auch ein Foto, wenn du eins auswählst. Die Handerkennung läuft in deinem Browser; kein Foto und kein Video wird jemals an uns oder an andere geschickt.',
      ],
      [
        'Was wir speichern',
        'Deine Handmaße in Millimetern und deine Antworten, um deinen Fit zu berechnen, und welche Shop-Links angeklickt werden. Ohne Konto ist dein Fit nur über seinen eigenen Link erreichbar. Mit Konto speichern wir auch deine E-Mail-Adresse, deine Fits mit den Namen, die du ihnen gegeben hast, deine Einwilligungen (mit Datum und dem Wortlaut, den du gesehen hast) und eine Kopie der E-Mails, die wir dir schicken.',
      ],
      [
        'Warum',
        'Um deinen Fit zu berechnen und zu zeigen (das, worum du gebeten hast). E-Mails zu neuen Darts bekommst du nur mit deiner gesonderten Einwilligung, die du mit einem Klick widerrufen kannst.',
      ],
      [
        'Wer die Daten verarbeitet',
        'Unser Hosting und unsere Datenbank in der EU und, wenn wir dir schreiben, unser E-Mail-Anbieter. Wie bei jeder Website sieht das Hosting deine IP-Adresse; wir speichern sie nicht und leiten daraus nur dein Land ab, damit du Shops siehst, die zu dir liefern.',
      ],
      [
        'Wie lange',
        'Fits ohne Konto und Kopien unserer E-Mails bewahren wir 90 Tage auf. Konten, die 24 Monate lang nicht genutzt wurden, löschen wir. Unter Meine Fits kannst du alles selbst herunterladen oder löschen.',
      ],
      [
        'Anonyme Messungen',
        'Von jedem Fit behalten wir außerdem eine anonyme Zeile: deine Handmaße in ganzen Millimetern, deine Größe, deine Antworten zu deinem Wurf, Land, Monat und den berechneten idealen Dart. Kein Konto, keine Verbindung zu deinem Fit, keine Uhrzeit und kein Bild. Das hilft uns, das Messen und die Empfehlungen zu verbessern.',
      ],
      [
        'Cookies',
        'Nur ein Anmelde-Cookie, wenn du ein Konto nutzt. Deine Sprache, dein Land und die Fits von diesem Gerät merkt sich dein Browser selbst, sie bleiben also bei dir. Es gibt keine Werbe- oder Tracking-Cookies.',
      ],
      [
        'Besucherstatistik',
        'Wir zählen Seitenaufrufe mit Vercel Web Analytics: ohne Cookies, ohne gespeicherte IP-Adresse, nur Summen. Wir sehen, welche Art von Seite aufgerufen wird und wie weit der Scan kommt, nie deine Maße oder die Nummer deines Fits.',
      ],
      ['Alter', 'Konten und E-Mails ab 16. Für einen Fit brauchst du kein Konto.'],
      [
        'Shop-Links',
        'Wenn du über einen Link kaufst, kann DartFit eine Provision bekommen. Auf die Reihenfolge hat das nie Einfluss.',
      ],
    ],
  },
} as const;

export function privacyView(root: HTMLElement) {
  const c = COPY[getLang()];
  root.append(
    h(
      'section',
      { class: 'stack' },
      h('h1', null, c.title),
      h('p', { class: 'small' }, c.draft),
      ...c.blocks.flatMap(([title, body]) => [h('h2', { class: 'h-sub' }, title), h('p', null, body)]),
    ),
  );
}
