import { h } from '../h';
import { getLang } from '../i18n';

/** Plain-language privacy notice. The final text needs review by a Dutch privacy lawyer before launch. */
const COPY = {
  nl: {
    title: 'Privacy',
    draft: 'Concepttekst: wordt voor de lancering juridisch gecontroleerd.',
    blocks: [
      [
        'Je foto blijft van jou',
        'Je telefoon kijkt zelf naar je hand. Het camerabeeld, of de foto die je kiest, blijft daar en gaat nooit naar ons of naar iemand anders. Ook de kleur die we je getekende hand geven, blijft op je telefoon.',
      ],
      [
        'Wat we wel bewaren',
        'Om je darts te vinden bewaren we de maten van je hand in millimeters en je antwoorden. Heb je geen account, dan kan alleen iemand met de unieke link bij je fit. We houden ook bij op welke winkellinks er geklikt wordt.\n\nMaak je een account, dan bewaren we ook je e-mailadres, je fits met de naam die je ze gaf, waar je toestemming voor gaf (met de datum en de tekst die je zag) en een kopie van de mails die we je sturen.',
      ],
      [
        'Waarom we dat doen',
        'We gebruiken het om te doen wat je vraagt: je fit uitrekenen en laten zien. Een mailtje over nieuwe darts krijg je alleen als je daar apart ja op zegt, en je kunt je altijd met één klik bedenken.',
      ],
      [
        'Wie er nog meer bij kan',
        'Onze website en onze database staan in de EU. Als we je mailen, gaat dat via een e-mailprovider. De partij die onze website draait ziet je IP-adres, zoals bij elke website. Wij bewaren het niet en kijken er alleen aan af in welk land je bent, zodat je winkels ziet die bij jou bezorgen.',
      ],
      [
        'Hoe lang we het bewaren',
        'Een fit zonder account en de kopieën van onze mails verdwijnen na 90 dagen. Een account dat je 24 maanden niet gebruikt, verwijderen we. Je kunt ook zelf alles downloaden of weggooien, onder Mijn fits.',
      ],
      [
        'Wat we ervan leren',
        'Van elke fit bewaren we apart één anonieme regel, zodat we beter leren meten en beter advies kunnen geven. Daarin staan de maten van je hand in hele millimeters, je lengte, je antwoorden over hoe je gooit, je land, de maand en de dart die we uitrekenden. Er zit geen account, link, tijdstip of foto bij, dus we weten niet dat jij het bent.',
      ],
      [
        'Cookies',
        'We gebruiken één cookie, en alleen als je inlogt. Je taal, je land en de fits die je op dit toestel maakt, onthoudt je eigen browser. We volgen je niet en we tonen geen advertenties die je volgen.',
      ],
      [
        'Hoeveel mensen er langskomen',
        'We tellen met Vercel Web Analytics hoe vaak een pagina bekeken wordt en hoe ver mensen komen met de scan. Dat gaat zonder cookies en zonder je IP-adres te bewaren, en we zien alleen totalen. Je maten en het nummer van je fit zitten er nooit bij.',
      ],
      [
        'Ben je jonger dan 16?',
        'Dan kun je gewoon een fit maken, want daar heb je geen account voor nodig. Een account of mails van ons kunnen pas vanaf je zestiende.',
      ],
      [
        'Als je iets koopt',
        'Koop je darts via een link op onze site, dan krijgen we soms een commissie van de winkel. Passen twee darts bijna even goed, dan laten we de dart zien die daar echt te koop is.',
      ],
    ],
  },
  en: {
    title: 'Privacy',
    draft: 'Draft text: to be reviewed by a lawyer before launch.',
    blocks: [
      [
        'Your photo stays yours',
        'Your phone looks at your hand all by itself. The camera image, or the photo you choose, stays there and is never sent to us or to anyone else. The colour we give your drawn hand stays on your phone too.',
      ],
      [
        'What we do keep',
        'To find your darts we keep the measurements of your hand in millimetres and your answers. If you don’t have an account, only someone with the unique link can get to your fit. We also keep track of which shop links get clicked.\n\nIf you make an account, we also keep your email address, your fits with the names you gave them, what you gave your consent to (with the date and the wording you saw) and a copy of the emails we send you.',
      ],
      [
        'Why we do that',
        'We use it to do what you ask: work out your fit and show it to you. You only get an email about new darts if you separately say yes to that, and you can always change your mind with one click.',
      ],
      [
        'Who else is involved',
        'Our website and our database are in the EU. When we email you, that goes through an email provider. The company that runs our website sees your IP address, as with every website. We don’t store it, and only use it to see which country you’re in, so that you get shops that deliver to you.',
      ],
      [
        'How long we keep it',
        'A fit without an account and the copies of our emails disappear after 90 days. An account you haven’t used for 24 months gets deleted. You can also download or throw away everything yourself, under My fits.',
      ],
      [
        'What we learn from it',
        'From every fit we separately keep one anonymous line, so that we get better at measuring and advising. It holds the measurements of your hand in whole millimetres, your height, your answers about how you throw, your country, the month and the dart we worked out. There’s no account, link, time or photo with it, so we don’t know that it’s you.',
      ],
      [
        'Cookies',
        'We use one cookie, and only if you sign in. Your own browser remembers your language, your country and the fits you make on this device. We don’t track you, and we don’t show ads that do.',
      ],
      [
        'How many people drop by',
        'We use Vercel Web Analytics to count how often a page is viewed and how far people get with the scan. That works without cookies and without storing your IP address, and we only see totals. Your measurements and the number of your fit are never part of it.',
      ],
      [
        'Are you under 16?',
        'Then you can still make a fit, because you don’t need an account for that. An account or emails from us are only possible from the age of sixteen.',
      ],
      [
        'If you buy something',
        'If you buy darts through a link on our site, we sometimes get a commission from the shop. If two darts fit you almost equally well, we show you the one they really have for sale.',
      ],
    ],
  },
  de: {
    title: 'Datenschutz',
    draft: 'Entwurf: Der Text wird vor dem Start juristisch geprüft.',
    blocks: [
      [
        'Dein Foto bleibt deins',
        'Dein Handy schaut sich deine Hand ganz allein an. Das Kamerabild oder das Foto, das du auswählst, bleibt dort und geht nie an uns oder an jemand anderen. Auch die Farbe, die deine gezeichnete Hand bekommt, bleibt auf deinem Handy.',
      ],
      [
        'Was wir aber speichern',
        'Um deine Darts zu finden, speichern wir die Maße deiner Hand in Millimetern und deine Antworten. Hast du kein Konto, kommt nur jemand mit dem eigenen Link an deinen Fit. Wir halten auch fest, welche Shop-Links angeklickt werden.\n\nLegst du ein Konto an, speichern wir außerdem deine E-Mail-Adresse, deine Fits mit den Namen, die du ihnen gegeben hast, wozu du eingewilligt hast (mit Datum und dem Wortlaut, den du gesehen hast) und eine Kopie der E-Mails, die wir dir schicken.',
      ],
      [
        'Warum wir das tun',
        'Wir nutzen es, um zu tun, worum du uns bittest: deinen Fit auszurechnen und dir zu zeigen. Eine E-Mail zu neuen Darts bekommst du nur, wenn du dazu gesondert Ja sagst, und du kannst es dir jederzeit mit einem Klick anders überlegen.',
      ],
      [
        'Wer sonst noch beteiligt ist',
        'Unsere Website und unsere Datenbank liegen in der EU. Wenn wir dir schreiben, läuft das über einen E-Mail-Anbieter. Die Firma, die unsere Website betreibt, sieht deine IP-Adresse, wie bei jeder Website. Wir speichern sie nicht und lesen daraus nur ab, in welchem Land du bist, damit du Shops siehst, die zu dir liefern.',
      ],
      [
        'Wie lange wir es behalten',
        'Ein Fit ohne Konto und die Kopien unserer E-Mails verschwinden nach 90 Tagen. Ein Konto, das du 24 Monate lang nicht nutzt, löschen wir. Unter Meine Fits kannst du auch selbst alles herunterladen oder löschen.',
      ],
      [
        'Was wir daraus lernen',
        'Von jedem Fit behalten wir getrennt davon eine anonyme Zeile, damit wir besser messen und besser beraten können. Darin stehen die Maße deiner Hand in ganzen Millimetern, deine Körpergröße, deine Antworten zu deinem Wurf, dein Land, der Monat und der Dart, den wir ausgerechnet haben. Ein Konto, ein Link, eine Uhrzeit oder ein Foto ist nicht dabei, wir wissen also nicht, dass du es bist.',
      ],
      [
        'Cookies',
        'Wir verwenden ein einziges Cookie, und das nur, wenn du dich anmeldest. Deine Sprache, dein Land und die Fits, die du auf diesem Gerät machst, merkt sich dein eigener Browser. Wir verfolgen dich nicht und zeigen keine Werbung, die das tut.',
      ],
      [
        'Wie viele Leute vorbeischauen',
        'Mit Vercel Web Analytics zählen wir, wie oft eine Seite aufgerufen wird und wie weit die Leute beim Scan kommen. Das geht ohne Cookies und ohne deine IP-Adresse zu speichern, und wir sehen nur Summen. Deine Maße und die Nummer deines Fits sind nie dabei.',
      ],
      [
        'Bist du unter 16?',
        'Dann kannst du trotzdem einen Fit machen, denn dafür brauchst du kein Konto. Ein Konto oder E-Mails von uns gibt es erst ab sechzehn.',
      ],
      [
        'Wenn du etwas kaufst',
        'Kaufst du Darts über einen Link auf unserer Seite, bekommen wir manchmal eine Provision vom Shop. Passen zwei Darts fast gleich gut, zeigen wir dir den, den es dort wirklich zu kaufen gibt.',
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
      ...c.blocks.flatMap(([title, body]) => [
        h('h2', { class: 'h-sub' }, title),
        ...body.split('\n\n').map((p) => h('p', null, p)),
      ]),
    ),
  );
}
