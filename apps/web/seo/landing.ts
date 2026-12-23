/**
 * The landing page per language (/nl/, /en/, /de/): one reason to try it, one button, what happens, and the
 * guides for whoever wants to read on. `appDescription` and `features` are only for search engines.
 * How to write: see the top of ./guides.ts.
 */
import type { Lang } from './types';
import type { EngineFacts } from './samples';

export interface LandingCopy {
  title: string;
  description: string;
  h1: string;
  intro: string;
  stepsH2: string;
  steps: [string, string, string];
  shelves: Record<'buy' | 'choose' | 'play' | 'watch', string>;
  faqH2: string;
  faq: Array<[string, string]>;
  /** WebApplication description and feature list (structured data). */
  appDescription: string;
  features: string[];
}

export const LANDING: Record<Lang, LandingCopy> = {
  nl: {
    title: 'Dartfinder: darts die bij je hand passen | DartFit',
    description:
      'Laat je telefoon even naar je hand kijken en je weet welke darts er goed in liggen. Je foto blijft gewoon van jou.',
    h1: 'Vind darts die bij je hand passen',
    intro:
      'Iedereen houdt een dart anders vast, en toch kopen de meeste mensen gewoon wat er in het schap ligt. Laat je telefoon even naar je hand kijken, dan zie je welke darts daar wél goed in liggen.',
    stepsH2: 'Zo gaat het',
    steps: [
      'Je houdt je hand voor de camera van je telefoon. De foto blijft bij jou.',
      'Je vertelt met een paar tikjes hoe je gooit. Je hoeft er geen verstand van te hebben.',
      'Je krijgt je darts te zien, voor elk budget eentje, en je ontdekt welke prof net zo gooit als jij.',
    ],
    shelves: { buy: 'Op zoek naar nieuwe darts?', choose: 'Meer weten over darts?', play: 'Beter leren gooien', watch: 'Darts kijken' },
    faqH2: 'Dit vragen mensen ons vaak',
    faq: [
      [
        'Kost het iets?',
        'Nee, en je hebt ook geen account nodig. Koop je je darts via een link op onze site, dan krijgen wij soms een kleine commissie van de winkel. Passen twee darts bijna even goed, dan laten we de dart zien die daar echt te koop is.',
      ],
      [
        'Zien jullie de foto van mijn hand?',
        'Nee, die komt niet van je telefoon af. Wij krijgen alleen de maten van je hand, want die hebben we nodig om je darts te vinden.',
      ],
      [
        'Moet ik er een pasje bij leggen?',
        'Dat hoeft niet. Met een pasje ernaast weten we precies hoe groot je hand is. Zonder pasje vragen we hoe lang je bent en schatten we het daaruit.',
      ],
    ],
    appDescription:
      'Dartfitting op je telefoon: scant je hand met de telefooncamera, vraagt hoe je de dart vasthoudt en gooit, en zet {darts} steeltip darts op volgorde in drie prijsklassen.',
    features: [
      'Je hand meten met de telefooncamera, op je eigen telefoon (een pasje maakt het preciezer)',
      'Vragen over vasthouden, vingers, worp en grip',
      'Ideaal gewicht, barrellengte en dikte',
      'Rangorde van {darts} steeltip darts in drie prijsklassen',
      'De prof met de dart die het dichtst bij de jouwe ligt',
      'Cadeaustand zonder handscan',
    ],
  },
  en: {
    title: 'Dart finder: darts that fit your hand | DartFit',
    description:
      'Let your phone have a look at your hand, and within a minute you’ll know which darts sit well in it. It’s free, and your photo stays with you.',
    h1: 'Find darts that fit your hand',
    intro:
      'Everyone holds a dart differently, and yet most people just buy whatever is on the shelf. Let your phone have a look at your hand, and you’ll see which darts really do sit well in it.',
    stepsH2: 'Here’s how it goes',
    steps: [
      'You hold your hand up to your phone’s camera. The photo stays with you.',
      'You tell us how you throw with a few taps. You don’t need to know anything about darts.',
      'You get to see your darts, one for each budget, and you find out which pro throws just like you.',
    ],
    shelves: { buy: 'Looking for new darts?', choose: 'Want to know more about darts?', play: 'Learning to throw better', watch: 'Watching darts' },
    faqH2: 'What people often ask us',
    faq: [
      [
        'Does it cost anything?',
        'No, it’s free and you don’t need an account. If you buy your darts through a link on our site, the shop sometimes pays us a small commission. If two darts fit you almost equally well, we show you the one they really have for sale.',
      ],
      [
        'Do you see the photo of my hand?',
        'No, it never leaves your phone. All we get is the measurements of your hand, because we need those to find your darts.',
      ],
      [
        'Do I have to put a bank card next to it?',
        'You don’t have to. With a card next to it we know exactly how big your hand is. Without one we ask how tall you are and estimate it from that.',
      ],
    ],
    appDescription:
      'Free dart fitting on your phone: scans your hand with the phone camera, asks how you hold and throw, and ranks {darts} steel-tip darts in three price classes.',
    features: [
      'Hand measurement with the phone camera, on the device (a bank card makes it more precise)',
      'Questions on hold, fingers, throw and grip',
      'Ideal weight, barrel length and thickness',
      'Ranking of {darts} steel-tip darts in three price classes',
      'The pro whose dart is closest to yours',
      'Gift mode without a hand scan',
    ],
  },
  de: {
    title: 'Dart-Finder: Darts, die zu deiner Hand passen | DartFit',
    description:
      'Lass dein Handy kurz auf deine Hand schauen, und nach einer Minute weißt du, welche Darts gut darin liegen. Kostenlos, und dein Foto bleibt bei dir.',
    h1: 'Finde Darts, die zu deiner Hand passen',
    intro:
      'Jeder hält einen Dart anders, und trotzdem kaufen die meisten einfach, was gerade im Regal liegt. Lass dein Handy kurz auf deine Hand schauen, dann siehst du, welche Darts wirklich gut darin liegen.',
    stepsH2: 'So läuft es ab',
    steps: [
      'Du hältst deine Hand vor die Handykamera. Das Foto bleibt bei dir.',
      'Du erzählst uns mit ein paar Klicks, wie du wirfst. Auskennen musst du dich dafür nicht.',
      'Du bekommst deine Darts zu sehen, einen für jedes Budget, und erfährst, welcher Profi genauso wirft wie du.',
    ],
    shelves: { buy: 'Suchst du neue Darts?', choose: 'Mehr über Darts erfahren', play: 'Besser werfen lernen', watch: 'Darts schauen' },
    faqH2: 'Das werden wir oft gefragt',
    faq: [
      [
        'Kostet das etwas?',
        'Nein, es ist kostenlos, und du brauchst kein Konto. Wenn du deine Darts über einen Link auf unserer Seite kaufst, zahlt uns der Shop manchmal eine kleine Provision. Passen zwei Darts fast gleich gut, zeigen wir dir den, den es dort wirklich zu kaufen gibt.',
      ],
      [
        'Seht ihr das Foto von meiner Hand?',
        'Nein, es verlässt dein Handy nicht. Wir bekommen nur die Maße deiner Hand, denn die brauchen wir, um deine Darts zu finden.',
      ],
      [
        'Muss ich eine Karte daneben legen?',
        'Das musst du nicht. Mit einer Karte daneben wissen wir genau, wie groß deine Hand ist. Ohne Karte fragen wir nach deiner Körpergröße und schätzen es daraus.',
      ],
    ],
    appDescription:
      'Kostenloses Dart-Fitting auf dem Handy: scannt deine Hand mit der Handykamera, fragt, wie du den Dart hältst und wirfst, und ordnet {darts} Steeldarts in drei Preisklassen.',
    features: [
      'Handmessung mit der Handykamera, auf dem eigenen Gerät (eine Karte macht sie genauer)',
      'Fragen zu Griffposition, Fingern, Wurf und Grip',
      'Ideales Gewicht, Barrellänge und Dicke',
      'Rangfolge von {darts} Steeldarts in drei Preisklassen',
      'Der Profi, dessen Dart deinem am nächsten liegt',
      'Geschenkmodus ohne Handscan',
    ],
  },
};

/**
 * The CTA on the gift page (owner, 16 Dec): straight into the gift questions, the outcome in one
 * sentence, and no card or scan, because there is no hand to scan.
 */
export const GIFT_CTA: Record<Lang, { sub: string; btn: string; banner: string }> = {
  en: {
    sub: 'With a few simple questions, we work out which dart suits them best.',
    btn: 'Find the darts that fit them',
    banner: 'We work out which dart best fits the hand of the person you’re buying for.',
  },
  nl: {
    sub: 'Met een paar simpele vragen schatten we welke dart het beste bij diegene past.',
    btn: 'Vind de passende darts',
    banner: 'We rekenen uit welke dart het best past bij de hand van degene voor wie je koopt.',
  },
  de: {
    sub: 'Mit ein paar einfachen Fragen schätzen wir, welcher Dart am besten zu ihm oder ihr passt.',
    btn: 'Passende Darts finden',
    banner: 'Wir rechnen aus, welcher Dart am besten zur Hand der Person passt, für die du kaufst.',
  },
};

/** The line above the button where someone came for something else than choosing darts. */
export const UTILITY_CTA: Record<Lang, { checkout: string; other: string }> = {
  en: {
    checkout: 'Got your finishes sorted? Then see whether your darts suit your hand as well.',
    other: 'Fancy a throw yourself? In about a minute you’ll know which darts suit your hand.',
  },
  nl: {
    checkout: 'Zit je uitgooi goed? Kijk dan ook eens of je darts wel bij je hand passen.',
    other: 'Zin gekregen om zelf te gooien? Ontdek welke darts bij je hand passen.',
  },
  de: {
    checkout: 'Sitzt dein Finish? Dann schau doch auch, ob deine Darts zu deiner Hand passen.',
    other: 'Lust, selbst zu werfen? In etwa einer Minute weißt du, welche Darts zu deiner Hand passen.',
  },
};

export type { EngineFacts };
