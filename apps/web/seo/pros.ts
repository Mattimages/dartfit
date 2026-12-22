/** Copy for the pro pages ("which darts does Luke Littler throw?"). How to write: see ./guides.ts. */
import type { Lang } from './types';

type Shape = 'straight' | 'torpedo' | 'tapered' | 'bomb' | 'scalloped';

/** {name}, {model}, {w} (g), {pw} (the weight they throw themselves), {src} (who says so), {n} (pros). */
export interface ProCopy {
  slug: string;
  index: { title: string; description: string; h1: string; intro: string; photos: string; photosP: string };
  /** The first that fits in a search result is used. */
  titles: string[];
  descriptions: string[];
  h1: string;
  /** What they throw; `Plain` when we don't know the barrel's shape. */
  exact: string;
  signature: string;
  aBarrel: Record<Shape, string>;
  aBarrelPlain: string;
  plays: string;
  played: string;
  fitH2: string;
  hold: Record<Shape, string>;
  length: { short: string; mid: string; long: string };
  thick: { slim: string; chunky: string };
  fitEnd: string;
  cta: string;
  similarH2: string;
  about: string;
  sizes: string;
  specs: Record<'weight' | 'length' | 'diameter' | 'shape' | 'tungsten', string>;
  shapes: Record<Shape, string>;
  othersH2: string;
  all: string;
}

export const PRO_COPY: Record<Lang, ProCopy> = {
  nl: {
    slug: 'profs',
    index: {
      title: 'Met welke darts gooien de profs?',
      description:
        'De een zweert bij {minW} gram en de ander gooit met {maxW}. Kijk met welke darts je favoriete prof gooit, en of die ook iets voor jou zouden zijn.',
      h1: 'Met welke darts gooien de profs?',
      intro:
        'De een zweert bij {minW} gram en de ander gooit met {maxW}, en toch staan ze op hetzelfde podium. Tik op je favoriet om te zien welke dart het is en of die ook iets voor jou zou zijn.',
      photos: 'Wie heeft deze foto’s gemaakt?',
      photosP: 'De foto’s komen van Wikimedia Commons. We gebruiken ze met een Creative Commons-licentie en hebben ze bijgesneden.',
    },
    titles: ['Met welke darts gooit {name}?', 'De darts van {name}'],
    descriptions: [
      'Benieuwd met welke darts {name} gooit? Het is de {model}. Lees voor wie die fijn in de hand ligt en welke darts erop lijken.',
      '{name} gooit met de {model}. Lees voor wie die dart fijn in de hand ligt en welke darts er het meest op lijken.',
      '{name} gooit met de {model}. Lees voor wie die fijn in de hand ligt.',
    ],
    h1: 'Met welke darts gooit {name}?',
    exact: '{name} gooit met de {model}.',
    signature: 'Er is een dart naar {name} vernoemd, en dat is de {model}.',
    aBarrel: {
      straight: 'Die weegt {w} gram en heeft een rechte barrel.',
      torpedo: 'Die weegt {w} gram en heeft de vorm van een torpedo, dus met het gewicht voorin.',
      tapered: 'Die weegt {w} gram en heeft een barrel die naar achteren toe steeds dunner wordt.',
      bomb: 'Die weegt {w} gram en heeft een korte, dikke barrel die darters een bomb noemen.',
      scalloped: 'Die weegt {w} gram en heeft een barrel met een kuiltje voor je vingers.',
    },
    aBarrelPlain: 'Die weegt {w} gram.',
    plays: 'Volgens {src} gooit {name} zelf trouwens met {pw} gram.',
    played: 'Volgens {src} gooide {name} zelf trouwens met {pw} gram.',
    fitH2: 'Is die dart ook iets voor jou?',
    hold: {
      straight: 'Een rechte barrel kun je pakken waar je wilt, dus daar komen de meeste mensen goed mee uit de voeten.',
      torpedo: 'Hij ligt het fijnst als je je dart voorin vasthoudt.',
      tapered: 'Hij ligt het fijnst als je je dart wat verder naar achteren vasthoudt.',
      bomb: 'Hij ligt het fijnst als je je vingers dicht bij elkaar houdt.',
      scalloped: 'Je vingers vinden er vanzelf steeds dezelfde plek op.',
    },
    length: {
      short: 'Lang is hij niet, dus gooi je met vier vingers, dan wordt het krap.',
      mid: 'Met drie vingers heb je er genoeg ruimte op.',
      long: 'Hij is aan de lange kant, dus ook met vier vingers heb je ruimte genoeg.',
    },
    thick: {
      slim: 'Heb je grote handen, dan kan hij wat dun aanvoelen.',
      chunky: 'Hij is lekker dik, en dat is prettig als je grote handen hebt.',
    },
    fitEnd: 'Maar een prof kiest een dart voor de eigen hand, en die van jou is weer anders gebouwd.',
    cta: 'In ongeveer een minuut weet je of de dart van {name} ook in jouw hand past.',
    similarH2: 'Deze darts lijken erop',
    about: '{w} gram, ongeveer {p}',
    sizes: 'Alle maten van de {model}',
    specs: { weight: 'Gewicht', length: 'Lengte', diameter: 'Dikte', shape: 'Vorm', tungsten: 'Tungsten' },
    shapes: { straight: 'Recht', torpedo: 'Torpedo', tapered: 'Taps', bomb: 'Bomb', scalloped: 'Scalloped' },
    othersH2: 'Kijk ook eens bij',
    all: 'Alle profs',
  },
  en: {
    slug: 'pros',
    index: {
      title: 'Which darts do the pros throw?',
      description:
        'One swears by {minW} grams and another throws {maxW}. See which darts your favourite pro uses, and whether they might be something for you too.',
      h1: 'Which darts do the pros throw?',
      intro:
        'One swears by {minW} grams and another throws {maxW}, and yet they share the same stage. Tap your favourite to see which dart it is and whether it might be something for you too.',
      photos: 'Who took these photos?',
      photosP: 'The photos come from Wikimedia Commons. We use them under a Creative Commons licence and have cropped them.',
    },
    titles: ['Which darts does {name} throw?', '{name}’s darts'],
    descriptions: [
      'Wondering which darts {name} throws? It’s the {model}. Read whose hand they sit well in and which darts are most like them.',
      '{name} throws the {model}. Read whose hand that dart sits well in and which other darts are most like it.',
      '{name} throws the {model}. Read whose hand that dart sits well in.',
    ],
    h1: 'Which darts does {name} throw?',
    exact: '{name} throws the {model}.',
    signature: 'There’s a dart named after {name}, and that’s the {model}.',
    aBarrel: {
      straight: 'It weighs {w} grams and has a straight barrel.',
      torpedo: 'It weighs {w} grams and is shaped like a torpedo, so the weight sits at the front.',
      tapered: 'It weighs {w} grams and has a barrel that gets thinner and thinner towards the back.',
      bomb: 'It weighs {w} grams and has a short, fat barrel that darts players call a bomb.',
      scalloped: 'It weighs {w} grams and has a barrel with a dip in it for your fingers.',
    },
    aBarrelPlain: 'It weighs {w} grams.',
    plays: 'According to {src}, though, {name} throws {pw} grams.',
    played: 'According to {src}, though, {name} threw {pw} grams.',
    fitH2: 'Would that dart suit you too?',
    hold: {
      straight: 'You can hold a straight barrel wherever you like, so most people get along with it just fine.',
      torpedo: 'It feels best if you hold your dart near the front.',
      tapered: 'It feels best if you hold your dart a little further back.',
      bomb: 'It feels best if you keep your fingers close together.',
      scalloped: 'Your fingers will find the same spot on it by themselves every time.',
    },
    length: {
      short: 'It isn’t very long, so if you throw with four fingers it gets a bit tight.',
      mid: 'With three fingers you have plenty of room on it.',
      long: 'It’s on the long side, so even with four fingers you have plenty of room.',
    },
    thick: {
      slim: 'If you have big hands, it may feel a little thin.',
      chunky: 'It’s nice and thick, which is pleasant if you have big hands.',
    },
    fitEnd: 'But a pro chooses a dart for their own hand, and yours is built differently.',
    cta: 'In about a minute you’ll know whether {name}’s dart fits your hand too.',
    similarH2: 'These darts are a lot like it',
    about: '{w} grams, around {p}',
    sizes: 'All the sizes of the {model}',
    specs: { weight: 'Weight', length: 'Length', diameter: 'Thickness', shape: 'Shape', tungsten: 'Tungsten' },
    shapes: { straight: 'Straight', torpedo: 'Torpedo', tapered: 'Tapered', bomb: 'Bomb', scalloped: 'Scalloped' },
    othersH2: 'Have a look at these too',
    all: 'All the pros',
  },
  de: {
    slug: 'profis',
    index: {
      title: 'Mit welchen Darts werfen die Profis?',
      description:
        'Der eine schwört auf {minW} Gramm, der andere wirft {maxW}. Schau, mit welchen Darts dein Lieblingsprofi wirft und ob sie auch etwas für dich wären.',
      h1: 'Mit welchen Darts werfen die Profis?',
      intro:
        'Der eine schwört auf {minW} Gramm, der andere wirft {maxW}, und trotzdem stehen beide auf derselben Bühne. Tipp auf deinen Favoriten, dann siehst du, welcher Dart es ist und ob er auch etwas für dich wäre.',
      photos: 'Wer hat diese Fotos gemacht?',
      photosP: 'Die Fotos stammen von Wikimedia Commons. Wir nutzen sie unter einer Creative-Commons-Lizenz und haben sie zugeschnitten.',
    },
    titles: ['Mit welchen Darts wirft {name}?', 'Die Darts von {name}'],
    descriptions: [
      'Mit welchen Darts wirft {name}? Es ist der {model}. Lies, für welche Hände er sich gut eignet und welche Darts ihm ähnlich sind.',
      '{name} wirft den {model}. Lies, für welche Hände sich dieser Dart gut eignet und welche Darts ihm am ähnlichsten sind.',
      '{name} wirft den {model}. Lies, für welche Hände sich dieser Dart gut eignet.',
    ],
    h1: 'Mit welchen Darts wirft {name}?',
    exact: '{name} wirft den {model}.',
    signature: 'Nach {name} ist ein Dart benannt, und das ist der {model}.',
    aBarrel: {
      straight: 'Er wiegt {w} Gramm und hat ein gerades Barrel.',
      torpedo: 'Er wiegt {w} Gramm und ist geformt wie ein Torpedo, das Gewicht sitzt also vorne.',
      tapered: 'Er wiegt {w} Gramm und hat ein Barrel, das nach hinten immer dünner wird.',
      bomb: 'Er wiegt {w} Gramm und hat ein kurzes, dickes Barrel, das Dartspieler Bomb nennen.',
      scalloped: 'Er wiegt {w} Gramm und hat ein Barrel mit einer Mulde für deine Finger.',
    },
    aBarrelPlain: 'Er wiegt {w} Gramm.',
    plays: 'Laut {src} wirft {name} selbst übrigens {pw} Gramm.',
    played: 'Laut {src} warf {name} selbst übrigens {pw} Gramm.',
    fitH2: 'Wäre der Dart auch etwas für dich?',
    hold: {
      straight: 'Ein gerades Barrel kannst du greifen, wo du willst, deshalb kommen die meisten gut damit zurecht.',
      torpedo: 'Am angenehmsten liegt er, wenn du deinen Dart vorne hältst.',
      tapered: 'Am angenehmsten liegt er, wenn du deinen Dart etwas weiter hinten hältst.',
      bomb: 'Am angenehmsten liegt er, wenn du deine Finger eng beieinander hältst.',
      scalloped: 'Deine Finger finden darauf von allein immer dieselbe Stelle.',
    },
    length: {
      short: 'Lang ist er nicht, mit vier Fingern wird es also etwas eng.',
      mid: 'Mit drei Fingern hast du darauf genug Platz.',
      long: 'Er ist eher lang, du hast also auch mit vier Fingern genug Platz.',
    },
    thick: {
      slim: 'Hast du große Hände, kann er sich etwas dünn anfühlen.',
      chunky: 'Er ist schön dick, und das ist angenehm, wenn du große Hände hast.',
    },
    fitEnd: 'Aber ein Profi wählt seinen Dart für die eigene Hand, und deine ist wieder anders gebaut.',
    cta: 'In etwa einer Minute weißt du, ob der Dart von {name} auch in deine Hand passt.',
    similarH2: 'Diese Darts sind ihm ähnlich',
    about: '{w} Gramm, ungefähr {p}',
    sizes: 'Alle Maße des {model}',
    specs: { weight: 'Gewicht', length: 'Länge', diameter: 'Dicke', shape: 'Form', tungsten: 'Wolfram' },
    shapes: { straight: 'Gerade', torpedo: 'Torpedo', tapered: 'Konisch', bomb: 'Bomb', scalloped: 'Scalloped' },
    othersH2: 'Schau auch mal hier',
    all: 'Alle Profis',
  },
};
