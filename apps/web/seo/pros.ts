/** Copy for the pro pages ("which darts does Luke Littler throw?"). How to write: see ./guides.ts. */
import type { Lang } from './types';

type Shape = 'straight' | 'torpedo' | 'tapered' | 'bomb' | 'scalloped';

/**
 * {name}, {model}, {w} (g), {ws} (every weight it's sold in), {pw} (the weight they throw themselves), {src}
 * (who says so), {n} (pros). People search for "luke littler darts gewicht" and "how heavy are …'s darts",
 * so the title, the description and the first question are about the weight.
 */
export interface ProCopy {
  slug: string;
  index: {
    title: string;
    description: string;
    h1: string;
    intro: string;
    /** "23 grams, Target Luke Littler G1". */ line: string;
    photos: string;
    photosP: string;
  };
  /** The first that fits in a search result is used. */
  titles: string[];
  descriptions: string[];
  /** For who has stopped playing. */
  descriptionRetired: string;
  /** When nobody has written down what they throw themselves. */
  descriptionsPlain: string[];
  h1: string;
  /** What they throw; `Plain` when we don't know the barrel's shape. */
  exact: string;
  signature: string;
  aBarrel: Record<Shape, string>;
  /** How rough the barrel is: people look up a pro’s grip. */
  grip: { strong: string; middle: string; smooth: string };
  weightH2: string;
  weightH2Retired: string;
  plays: string;
  played: string;
  /** After `plays`/`played`: the weights in the shop. */
  sold: string;
  soldOne: string;
  /** No source for their own weight. */
  noWeight: string;
  noWeightOne: string;
  ownH2: string;
  own: string;
  ownCheaper: string;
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
      title: 'Hoeveel gram gooien de profs, en met welke darts?',
      line: '{w} gram, {model}',
      description:
        'De een zweert bij {minW} gram en de ander gooit met {maxW}. Kijk met welke darts je favoriete prof gooit, en of die ook iets voor jou zouden zijn.',
      h1: 'Met welke darts gooien de profs?',
      intro:
        'De een zweert bij {minW} gram en de ander gooit met {maxW}, en toch staan ze op hetzelfde podium. Tik op je favoriet om te zien welke dart het is en of die ook iets voor jou zou zijn.',
      photos: 'Wie heeft deze foto’s gemaakt?',
      photosP:
        'De foto’s komen van Wikimedia Commons. We gebruiken ze met een Creative Commons-licentie en hebben ze bijgesneden.',
    },
    titles: [
      'Darts van {name}: hoeveel gram en welk model?',
      'Darts van {name}: welk gewicht en model?',
      'De darts van {name}',
    ],
    descriptions: [
      '{name} gooit met {pw} gram. Kijk welk model dat is, wat het ongeveer kost en of die dart ook iets voor jouw hand zou zijn.',
      '{name} gooit met {pw} gram. Kijk welk model dat is, wat het ongeveer kost en of het iets voor jou is.',
    ],
    descriptionRetired:
      '{name} gooide met {pw} gram. Kijk welk model dat was, wat het ongeveer kost en of die dart ook iets voor jouw hand zou zijn.',
    descriptionsPlain: [
      'De dart van {name} is de {model}, en die is er in {ws} gram. Kijk wat hij ongeveer kost en of hij ook in jouw hand past.',
      '{name} heeft een eigen dart, de {model}, in {ws} gram. Kijk of hij ook in jouw hand past en wat hij ongeveer kost.',
      'De eigen dart van {name} is er in {ws} gram. Kijk welk model het is, wat hij ongeveer kost en of hij ook in jouw hand past.',
    ],
    h1: 'Met welke darts gooit {name}?',
    exact: '{name} gooit met de {model}.',
    signature: 'Er is een dart naar {name} vernoemd, en dat is de {model}.',
    aBarrel: {
      straight: 'Die heeft een rechte barrel.',
      torpedo: 'Die heeft de vorm van een torpedo, dus met het gewicht voorin.',
      tapered: 'Die heeft een barrel die naar achteren toe steeds dunner wordt.',
      bomb: 'Die heeft een korte, dikke barrel die darters een bomb noemen.',
      scalloped: 'Die heeft een barrel met een kuiltje voor je vingers.',
    },
    grip: {
      strong: 'Hij heeft flink wat grip.',
      middle: 'Hij heeft een gewone hoeveelheid grip, niet glad en niet ruw.',
      smooth: 'Hij is vrij glad.',
    },
    weightH2: 'Hoeveel gram gooit {name}?',
    weightH2Retired: 'Hoeveel gram gooide {name}?',
    plays: 'Volgens {src} gooit {name} met {pw} gram.',
    played: 'Volgens {src} gooide {name} met {pw} gram.',
    sold: 'In de winkel is de {model} er in {ws} gram, dus je hoeft niet hetzelfde gewicht te nemen.',
    soldOne: 'In de winkel vonden we de {model} in {ws} gram.',
    noWeight: 'Dat hebben we nergens zwart op wit gevonden. De {model} is er in elk geval in {ws} gram.',
    noWeightOne:
      'Dat hebben we nergens zwart op wit gevonden. De {model} die in de winkel ligt, weegt {ws} gram.',
    ownH2: 'Meer darts van {name}',
    own: 'Er zijn meer sets met dezelfde naam erop.',
    ownCheaper: 'Er zijn meer sets met dezelfde naam erop, en daar zitten ook goedkopere bij.',
    fitH2: 'Is die dart ook iets voor jou?',
    hold: {
      straight:
        'Een rechte barrel kun je pakken waar je wilt, dus daar komen de meeste mensen goed mee uit de voeten.',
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
    cta: 'Ontdek of de dart van {name} ook in jouw hand past.',
    similarH2: 'Deze darts lijken erop',
    about: '{w} gram, {p}',
    sizes: 'Alle maten van de {model}',
    specs: { weight: 'Gewicht', length: 'Lengte', diameter: 'Dikte', shape: 'Vorm', tungsten: 'Tungsten' },
    shapes: { straight: 'Recht', torpedo: 'Torpedo', tapered: 'Taps', bomb: 'Bomb', scalloped: 'Scalloped' },
    othersH2: 'Kijk ook eens bij',
    all: 'Alle profs',
  },
  en: {
    slug: 'pros',
    index: {
      title: 'What weight darts do the pros use, and which ones?',
      line: '{w} grams, {model}',
      description:
        'One swears by {minW} grams and another throws {maxW}. See which darts your favourite pro uses, and whether they might be something for you too.',
      h1: 'Which darts do the pros throw?',
      intro:
        'One swears by {minW} grams and another throws {maxW}, and yet they share the same stage. Tap your favourite to see which dart it is and whether it might be something for you too.',
      photos: 'Who took these photos?',
      photosP:
        'The photos come from Wikimedia Commons. We use them under a Creative Commons licence and have cropped them.',
    },
    titles: ['{name}’s darts: what weight and which model?', '{name}’s darts: weight and model'],
    descriptions: [
      '{name} throws {pw} gram darts. See which model they are, roughly what they cost and whether they would suit your own hand as well.',
      '{name} throws {pw} gram darts. See which model they are, roughly what they cost and whether they’d suit you.',
    ],
    descriptionRetired:
      '{name} threw {pw} gram darts. See which model that was, roughly what it costs and whether it would suit your own hand as well.',
    descriptionsPlain: [
      '{name}’s dart is the {model}, which comes in {ws} grams. See roughly what it costs and whether it would suit your hand too.',
      '{name} has a dart of their own, the {model}, in {ws} grams. See whether it would suit your hand too and what it costs.',
      '{name}’s own dart comes in {ws} grams. See which model it is, roughly what it costs and whether it would suit your hand too.',
    ],
    h1: 'Which darts does {name} throw?',
    exact: '{name} throws the {model}.',
    signature: 'There’s a dart named after {name}, and that’s the {model}.',
    aBarrel: {
      straight: 'It has a straight barrel.',
      torpedo: 'It’s shaped like a torpedo, so the weight sits at the front.',
      tapered: 'It has a barrel that gets thinner and thinner towards the back.',
      bomb: 'It has a short, fat barrel that darts players call a bomb.',
      scalloped: 'It has a barrel with a dip in it for your fingers.',
    },
    grip: {
      strong: 'It has plenty of grip.',
      middle: 'It has a medium grip, neither smooth nor rough.',
      smooth: 'It’s fairly smooth.',
    },
    weightH2: 'What weight darts does {name} use?',
    weightH2Retired: 'What weight darts did {name} use?',
    plays: 'According to {src}, {name} throws {pw} grams.',
    played: 'According to {src}, {name} threw {pw} grams.',
    sold: 'In the shops the {model} comes in {ws} grams, so you don’t have to pick the same weight.',
    soldOne: 'In the shops we found the {model} in {ws} grams.',
    noWeight:
      'We haven’t found that in writing anywhere. What we do know is that the {model} comes in {ws} grams.',
    noWeightOne: 'We haven’t found that in writing anywhere. The {model} you can buy weighs {ws} grams.',
    ownH2: 'More darts from {name}',
    own: 'There are more sets with the same name on them.',
    ownCheaper: 'There are more sets with the same name on them, and some of them are cheaper.',
    fitH2: 'Would that dart suit you too?',
    hold: {
      straight:
        'You can hold a straight barrel wherever you like, so most people get along with it just fine.',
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
    about: '{w} grams, {p}',
    sizes: 'All the sizes of the {model}',
    specs: {
      weight: 'Weight',
      length: 'Length',
      diameter: 'Thickness',
      shape: 'Shape',
      tungsten: 'Tungsten',
    },
    shapes: {
      straight: 'Straight',
      torpedo: 'Torpedo',
      tapered: 'Tapered',
      bomb: 'Bomb',
      scalloped: 'Scalloped',
    },
    othersH2: 'Have a look at these too',
    all: 'All the pros',
  },
  de: {
    slug: 'profis',
    index: {
      title: 'Wie viel Gramm werfen die Profis, und welche Darts?',
      line: '{w} Gramm, {model}',
      description:
        'Der eine schwört auf {minW} Gramm, der andere wirft {maxW}. Schau, mit welchen Darts dein Lieblingsprofi wirft und ob sie auch etwas für dich wären.',
      h1: 'Mit welchen Darts werfen die Profis?',
      intro:
        'Der eine schwört auf {minW} Gramm, der andere wirft {maxW}, und trotzdem stehen beide auf derselben Bühne. Tipp auf deinen Favoriten, dann siehst du, welcher Dart es ist und ob er auch etwas für dich wäre.',
      photos: 'Wer hat diese Fotos gemacht?',
      photosP:
        'Die Fotos stammen von Wikimedia Commons. Wir nutzen sie unter einer Creative-Commons-Lizenz und haben sie zugeschnitten.',
    },
    titles: ['{name} Darts: wie viel Gramm und welches Modell?', '{name} Darts: Gewicht und Modell'],
    descriptions: [
      '{name} wirft {pw} Gramm. Schau, welches Modell das ist, was es ungefähr kostet und ob der Dart auch in deine Hand passt.',
      '{name} wirft {pw} Gramm. Schau, welches Modell das ist, was es ungefähr kostet und ob es zu dir passt.',
    ],
    descriptionRetired:
      '{name} warf {pw} Gramm. Schau, welches Modell das war, was es ungefähr kostet und ob der Dart auch in deine Hand passt.',
    descriptionsPlain: [
      'Der Dart von {name} ist der {model}, und es gibt ihn mit {ws} Gramm. Schau, was er ungefähr kostet und ob er zu deiner Hand passt.',
      '{name} hat einen eigenen Dart, den {model}, mit {ws} Gramm. Schau, was er ungefähr kostet und ob er dir passt.',
      'Den Dart von {name} gibt es mit {ws} Gramm. Schau, welches Modell es ist, was es ungefähr kostet und ob es dir passt.',
    ],
    h1: 'Mit welchen Darts wirft {name}?',
    exact: '{name} wirft den {model}.',
    signature: 'Nach {name} ist ein Dart benannt, und das ist der {model}.',
    aBarrel: {
      straight: 'Er hat ein gerades Barrel.',
      torpedo: 'Er ist geformt wie ein Torpedo, das Gewicht sitzt also vorne.',
      tapered: 'Er hat ein Barrel, das nach hinten immer dünner wird.',
      bomb: 'Er hat ein kurzes, dickes Barrel, das Dartspieler Bomb nennen.',
      scalloped: 'Er hat ein Barrel mit einer Mulde für deine Finger.',
    },
    grip: {
      strong: 'Er hat ordentlich Grip.',
      middle: 'Er hat mittelviel Grip, also weder glatt noch rau.',
      smooth: 'Er ist ziemlich glatt.',
    },
    weightH2: 'Wie viel Gramm wirft {name}?',
    weightH2Retired: 'Wie viel Gramm warf {name}?',
    plays: 'Laut {src} wirft {name} ein Gewicht von {pw} Gramm.',
    played: 'Laut {src} warf {name} ein Gewicht von {pw} Gramm.',
    sold: 'Im Handel gibt es den {model} mit {ws} Gramm, du musst also nicht dasselbe Gewicht nehmen.',
    soldOne: 'Im Handel haben wir den {model} mit {ws} Gramm gefunden.',
    noWeight:
      'Schwarz auf weiß haben wir das nirgends gefunden. Den {model} gibt es jedenfalls mit {ws} Gramm.',
    noWeightOne:
      'Schwarz auf weiß haben wir das nirgends gefunden. Der {model} aus dem Handel wiegt {ws} Gramm.',
    ownH2: 'Weitere Darts von {name}',
    own: 'Es gibt noch mehr Sets mit demselben Namen.',
    ownCheaper: 'Es gibt noch mehr Sets mit demselben Namen, und einige davon sind günstiger.',
    fitH2: 'Wäre der Dart auch etwas für dich?',
    hold: {
      straight:
        'Ein gerades Barrel kannst du greifen, wo du willst, deshalb kommen die meisten gut damit zurecht.',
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
    about: '{w} Gramm, {p}',
    sizes: 'Alle Maße des {model}',
    specs: { weight: 'Gewicht', length: 'Länge', diameter: 'Dicke', shape: 'Form', tungsten: 'Wolfram' },
    shapes: {
      straight: 'Gerade',
      torpedo: 'Torpedo',
      tapered: 'Konisch',
      bomb: 'Bomb',
      scalloped: 'Scalloped',
    },
    othersH2: 'Schau auch mal hier',
    all: 'Alle Profis',
  },
};
