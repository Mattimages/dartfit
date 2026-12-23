/**
 * "Darts for big hands", "good darts under 50 euros", …: the pages for someone who wants to buy darts and
 * knows one thing about them already. The words are here, one text per language in the Markdown of
 * ./guides.ts, with {list} where the darts go; which darts those are is worked out in ./picks.ts.
 * How to write: see ./guides.ts. The words hold for any dart the engine may pick, so they name none.
 */
import type { Lang, ListKey, Page } from './types';

export const LIST_KEYS: ListKey[] = [
  'cheap',
  'cheapPros',
  'bigHands',
  'smallHands',
  'twoFingers',
  'strongGrip',
  'heavy',
  'light',
];
export const isList = (key: string): key is ListKey => (LIST_KEYS as string[]).includes(key);

type Shape = 'straight' | 'torpedo' | 'tapered' | 'bomb' | 'scalloped';
/** One line under a dart: "22 grams, with a straight barrel and plenty of grip". */
export const LINE: Record<
  Lang,
  { shape: Record<Shape, string>; grip: string; smooth: string; brass: string; w: string; pro: string }
> = {
  nl: {
    w: '{w} gram',
    shape: {
      straight: 'recht',
      torpedo: 'met het gewicht voorin',
      tapered: 'dunner naar achteren',
      bomb: 'kort en dik',
      scalloped: 'met een kuiltje voor je vingers',
    },
    grip: 'met veel grip',
    smooth: 'lekker glad',
    brass: 'van messing',
    pro: 'De dart van {name}',
  },
  en: {
    w: '{w} grams',
    shape: {
      straight: 'straight',
      torpedo: 'with the weight at the front',
      tapered: 'thinner towards the back',
      bomb: 'short and fat',
      scalloped: 'with a dip for your fingers',
    },
    grip: 'with plenty of grip',
    smooth: 'nice and smooth',
    brass: 'made of brass',
    pro: '{name}’s dart',
  },
  de: {
    w: '{w} Gramm',
    shape: {
      straight: 'gerade',
      torpedo: 'mit dem Gewicht vorne',
      tapered: 'nach hinten dünner',
      bomb: 'kurz und dick',
      scalloped: 'mit einer Mulde für deine Finger',
    },
    grip: 'mit viel Grip',
    smooth: 'schön glatt',
    brass: 'aus Messing',
    pro: 'Der Dart von {name}',
  },
};

export const LISTS: Record<Lang, Record<ListKey, Omit<Page, 'key'>>> = {
  nl: {
    cheap: {
      slug: 'goede-darts-tot-50-euro',
      h1: 'Goede darts tot 50 euro',
      title: 'Goede darts tot 50 euro: deze zijn hun geld waard',
      description:
        'Voor minder dan 50 euro koop je darts waar je jaren mee vooruit kunt. Dit zijn de sets die bij de meeste handen passen, met foto en prijsklasse.',
      text: `
Je hoeft geen honderd euro uit te geven om fijn te kunnen gooien. Deze darts kosten minder dan vijftig euro en passen bij de meeste handen, dus je zit er niet snel mee verkeerd.

{list}

## Wat krijg je minder dan bij een dure set?
Vooral minder afwerking. Een duurdere barrel is vaak wat dunner bij hetzelfde gewicht en heeft een mooiere laag eroverheen, maar je gooit er niet vanzelf beter mee. Voor vijftig euro vind je zelfs sets met negentig procent [tungsten](tungsten), en dat is hetzelfde spul waar de profs mee gooien.

Let dus liever op de vorm dan op de prijs. Weet je niet welke vorm bij je past, laat ons dan even [naar je hand kijken](scan), dan zoeken we ook in deze prijsklasse de beste voor je uit.
`,
    },
    cheapPros: {
      slug: 'darts-van-profs-tot-50-euro',
      h1: 'Darts van je favoriete prof tot 50 euro',
      title: 'Darts van je favoriete prof voor minder dan 50 euro',
      description:
        'De echte dart van een prof is duur, maar vaak is er een goedkopere met dezelfde naam erop. Dit zijn de sets tot 50 euro, van Littler tot Van Gerwen.',
      text: `
De dart waarmee een prof op tv staat kost al snel meer dan honderd euro. Gelukkig hangt er meestal ook een goedkopere set met dezelfde naam erop, en die is als cadeau minstens zo leuk.

{list}

## Is dat dan dezelfde dart?
Nee, eerlijk is eerlijk. De goedkoopste sets zijn van messing, en dat is lichter materiaal, dus de barrel is een stuk dikker dan die van de prof zelf. Om op een verjaardag of in de schuur mee te gooien is dat prima. Gooi je elke week, neem dan liever een set van tungsten, want die ligt slanker in de hand.

Wil je weten waar ze op het podium mee gooien? Dat lees je bij [de darts van de profs](pros).
`,
    },
    bigHands: {
      slug: 'darts-voor-grote-handen',
      h1: 'Darts voor grote handen',
      title: 'Darts voor grote handen: deze verdwijnen er niet in',
      description:
        'Voelt een dart in jouw hand als een satéprikker? Dit zijn de darts die wat dikker of zwaarder zijn en daardoor beter in grote handen liggen.',
      text: `
Heb je grote handen, dan voelt een gewone dart al snel als een satéprikker. Je knijpt harder dan nodig, en dat merk je aan je worp. Deze darts geven je wat meer om vast te houden.

{list}

## Waar let je op bij grote handen?
Vooral op de dikte. Vanaf een millimeter of zeven heb je echt iets tussen je vingers, en zo’n barrel kan ook wat meer wegen zonder dat hij lang wordt. Gooi je met drie of vier vingers, kies er dan een van vijftig millimeter of langer, want anders zitten ze elkaar in de weg.

We hebben hier gerekend met een hand van bijna 21 centimeter, van je pols tot het topje van je middelvinger. Is de jouwe anders gebouwd, dan zoeken we het graag [voor jouw hand](scan) uit.
`,
    },
    smallHands: {
      slug: 'darts-voor-kleine-handen',
      h1: 'Darts voor kleine handen',
      title: 'Darts voor kleine handen die niet te lomp voelen',
      description:
        'In een kleine hand voelt een zware, dikke dart lomp. Dit zijn de slankere en lichtere darts die daar beter in liggen, voor elk budget een paar.',
      text: `
In een kleine hand is een standaard dart al gauw een onhandig ding. Hij is te zwaar voor je vingers en je krijgt hem niet netjes los. Met deze slankere darts gaat dat een stuk makkelijker.

{list}

## Waar let je op bij kleine handen?
Kies liever twee gram minder dan je vrienden, dus eerder 21 gram dan 23. Je vingers hoeven dan minder te werken en je houdt het een hele avond vol. Een dunne barrel helpt ook, want daar komen je duim en je vingers makkelijk omheen.

We zijn hier uitgegaan van een hand van bijna 17 centimeter. Koop je voor een kind, wacht dan nog even met de dure set, want die hand groeit nog. Voor een volwassen hand kijken we [het graag precies na](scan).
`,
    },
    twoFingers: {
      slug: 'darts-voor-twee-vingers',
      h1: 'Darts als je met twee vingers gooit',
      title: 'Welke darts passen als je met twee vingers gooit?',
      description:
        'Gooi je met alleen je duim en wijsvinger, dan wil je een dart die je op één plek goed vast hebt. Deze passen het best bij een greep met twee vingers.',
      text: `
Je houdt je dart vast tussen je duim en je wijsvinger, en verder niets. Dat gooit heerlijk los, zolang de barrel niet te lang is en je vingers steeds dezelfde plek vinden. Zoek die plek in het midden, want voorin of achterin draait een dart tussen twee vingers zo weg. Deze darts zijn hier goed in.

{list}

## Waarom geen lange barrel?
Omdat je er niets aan hebt. Met twee vingers gebruik je maar een klein stukje van de dart, en de rest hangt er alleen maar aan te wiebelen. Op een kortere barrel zit het gewicht dicht bij je vingers, en dan gaat hij rustiger weg.

Glipt hij er toch wel eens uit, dan helpt [wat meer grip](strongGrip) vaak beter dan harder knijpen. En twijfel je of je er toch een derde vinger bij moet zetten, probeer dat dan gewoon eens een avond, want veel mensen gaan er rustiger van gooien.
`,
    },
    strongGrip: {
      slug: 'darts-met-veel-grip',
      h1: 'Darts met veel grip',
      title: 'Darts met veel grip, voor als ze uit je vingers glippen',
      description:
        'Glippen je darts weg zodra je vingers warm worden? Deze barrels hebben scherpe groeven of een ruwe frezing, zodat je ze niet hoeft fijn te knijpen.',
      text: `
Warme vingers, een volle kroeg, en je dart glijdt weg op het moment dat het ertoe doet. Dan wil je een barrel die jou vasthoudt in plaats van andersom. Deze darts hebben allemaal stevige groeven.

{list}

## Kan het ook te veel zijn?
Zeker. Als je dart bij het loslaten aan je vingers blijft hangen, gaat hij scheef weg, en dan heb je juist te veel grip. Droge handen hebben daar sneller last van. Bij [grip en knurling](grip) lees je hoe je dat verschil voelt.

Maak je oude darts ook eerst eens schoon, want in een vieze groef zit geen grip meer. Is het daarna nog steeds glibberen, dan is een ruwere barrel een goed idee.
`,
    },
    heavy: {
      slug: 'zware-darts',
      h1: 'Zware darts, vanaf 26 gram',
      title: 'Zware darts vanaf 26 gram: voor wie zijn ze fijn?',
      description:
        'Een zware dart vliegt rustig en laat zich niet snel van slag brengen. Dit zijn de beste sets vanaf 26 gram, en zo weet je of ze bij je worp passen.',
      text: `
Een zware dart gaat zijn eigen gang. Hij vliegt rustig, landt stevig en maakt een klein foutje in je worp minder zichtbaar. Vanaf 26 gram begint dat echt op te vallen, en dit zijn de darts waar we dan het eerst naar zouden kijken.

{list}

## Is een zware dart iets voor jou?
Gooi je hard en recht, of heb je grote handen, dan is de kans groot. Gooi je juist met een mooi boogje, dan moet je arm er een hele avond flink voor werken en vallen je darts tegen het einde vaak te laag.

Ga niet in één keer van 22 naar 28 gram. Twee gram erbij merk je al bij de eerste worp, en bij [welk gewicht je moet nemen](weight) lees je hoe je dat rustig uitzoekt.
`,
    },
    light: {
      slug: 'lichte-darts',
      h1: 'Lichte darts, tot 21 gram',
      title: 'Lichte darts tot 21 gram: voor wie zijn ze fijn?',
      description:
        'Een lichte dart kost je arm minder moeite en gaat vlot uit je hand. Dit zijn de fijnste sets tot en met 21 gram, en zo merk je of ze bij je passen.',
      text: `
Met een lichte dart hoef je niet te duwen. Je arm doet een klein beetje en de dart doet de rest, en dat is prettig als je een hele avond staat of gewoon met een boogje gooit. Dit zijn onze favorieten tot en met 21 gram.

{list}

## Is een lichte dart iets voor jou?
Vaak wel als je kleine handen hebt, of als je darts nu steeds te laag landen omdat je arm moe wordt. Wel vertelt een lichte dart het meteen als je hem slordig loslaat, dus je moet er even aan wennen.

Denk niet dat licht alleen voor beginners is. Gian van Veen gooit met 21 gram, en die staat gewoon bij de beste spelers van de wereld. Twijfel je, laat dan [je hand](scan) beslissen.
`,
    },
  },
  en: {
    cheap: {
      slug: 'best-cheap-darts',
      h1: 'The best cheap darts',
      title: 'Best cheap darts: sets under €50 that are worth it',
      description:
        'For less than 50 euros you can buy darts that will last you for years. These are the sets that suit most hands, each with a photo and its price class.',
      text: `
You don’t have to spend a hundred to enjoy your throw. These darts cost less than fifty euros, which is about £45 or $60, and they suit most hands, so it’s hard to go wrong with them.

{list}

## What do you miss out on compared with an expensive set?
Mostly the finish. A pricier barrel is often a little thinner at the same weight and has a nicer coating, but it won’t make you throw any better by itself. For fifty euros you can even find sets with ninety per cent [tungsten](tungsten), which is the same stuff the pros throw.

So look at the shape before you look at the price. If you don’t know which shape suits you, let us [take a look at your hand](scan) and we’ll find the best one in this price range too.
`,
    },
    cheapPros: {
      slug: 'cheap-pro-darts',
      h1: 'Your favourite pro’s darts under 50 euros',
      title: 'Pro players’ darts for less than €50',
      description:
        'A pro’s real match dart is expensive, but there’s often a cheaper set with the same name on it. Here are the ones under €50, from Littler to Van Gerwen.',
      text: `
The dart a pro throws on television easily costs more than a hundred euros. Luckily there’s usually a cheaper set with the same name on it, and as a present that one is just as much fun.

{list}

## So is it the same dart?
No, let’s be honest about that. The cheapest sets are made of brass, which is a lighter metal, so the barrel is a good deal fatter than the one the pro throws. For a birthday or a few games in the garage that’s absolutely fine. If you play every week, go for a tungsten set instead, because it sits slimmer in your hand.

Want to know what they throw on stage? You can read that at [the darts of the pros](pros).
`,
    },
    bigHands: {
      slug: 'best-darts-for-big-hands',
      h1: 'The best darts for big hands',
      title: 'Best darts for big hands: something to hold on to',
      description:
        'Does a dart feel like a cocktail stick in your hand? These darts are a little thicker or heavier, and that’s why they sit better in big hands.',
      text: `
If you have big hands, an ordinary dart soon feels like a cocktail stick. You squeeze harder than you need to, and it shows in your throw. These darts give you a bit more to hold on to.

{list}

## What should you look for with big hands?
Thickness, above all. From about seven millimetres you really have something between your fingers, and a barrel like that can weigh a bit more without getting long. If you throw with three or four fingers, pick one of fifty millimetres or more, or they’ll get in each other’s way.

We worked this out for a hand of almost 21 centimetres, from the wrist to the tip of the middle finger. If yours is built differently, we’ll happily work it out [for your own hand](scan).
`,
    },
    smallHands: {
      slug: 'best-darts-for-small-hands',
      h1: 'The best darts for small hands',
      title: 'Best darts for small hands that don’t feel clumsy',
      description:
        'In a small hand a heavy, fat dart feels clumsy. These are the slimmer and lighter darts that sit better in it, with a few for every budget.',
      text: `
In a small hand a standard dart is an awkward thing. It’s too heavy for your fingers and it never quite leaves them cleanly. These slimmer darts make that a lot easier.

{list}

## What should you look for with small hands?
Go two grams lighter than your friends, so 21 grams rather than 23. Your fingers have less work to do and you’ll last the whole evening. A thin barrel helps as well, because your thumb and fingers wrap around it easily.

We worked this out for a hand of almost 17 centimetres. If you’re buying for a child, hold off on the expensive set for now, because that hand is still growing. For a grown-up hand we’re happy to [check it properly](scan).
`,
    },
    twoFingers: {
      slug: 'best-darts-for-2-finger-grip',
      h1: 'The best darts for a 2 finger grip',
      title: 'Best darts for a 2 finger grip',
      description:
        'If you throw with just your thumb and index finger, you want a dart that sits right in one spot. These are the ones that suit a 2 finger grip best.',
      text: `
You hold your dart between your thumb and your index finger, and that’s it. It gives you a lovely loose throw, as long as the barrel isn’t too long and your fingers keep finding the same spot. Look for that spot in the middle, because near the front or the back a dart soon turns between two fingers. These darts are good at this.

{list}

## Why not a long barrel?
Because it does nothing for you. With two fingers you only use a small part of the dart, and the rest just dangles along. On a shorter barrel the weight sits close to your fingers, so it leaves your hand more calmly.

If it still slips now and then, [a bit more grip](strongGrip) often helps more than squeezing harder. And if you’re wondering whether to add a third finger after all, simply try it for an evening, because a lot of people throw more steadily that way.
`,
    },
    strongGrip: {
      slug: 'best-darts-with-strong-grip',
      h1: 'The best darts with a strong grip',
      title: 'Best grippy darts for when they slip from your fingers',
      description:
        'Do your darts slip as soon as your fingers get warm? These barrels have sharp grooves or a rough cut, so you don’t have to squeeze the life out of them.',
      text: `
Warm fingers, a packed pub, and your dart slides away just when it matters. That’s when you want a barrel that holds on to you instead of the other way round. These darts all have serious grooves.

{list}

## Can you have too much grip?
You certainly can. If the dart clings to your fingers when you let go, it leaves at an angle, and then you have more grip than you need. Dry hands run into that sooner. You can read how to feel the difference at [grip and knurling](grip).

Give your old darts a clean first as well, because a dirty groove has no grip left in it. If they still slip after that, a rougher barrel is a good idea.
`,
    },
    heavy: {
      slug: 'heavy-darts',
      h1: 'The best heavy darts, from 26 grams',
      title: 'Best heavy darts, from 26 grams: are they for you?',
      description:
        'A heavy dart flies calmly and isn’t easily upset. These are the best sets from 26 grams up, and this is how you know whether they suit your throw.',
      text: `
A heavy dart goes its own way. It flies calmly, lands firmly and hides a small mistake in your throw. From 26 grams you really start to notice that, and these are the darts we’d look at first.

{list}

## Is a heavy dart something for you?
If you throw hard and straight, or if you have big hands, there’s a good chance it is. If you throw with a nice arc instead, your arm has to work hard all evening and your darts tend to drop low towards the end.

Don’t jump from 22 to 28 grams in one go. You’ll notice two extra grams on the very first throw, and at [what weight darts to use](weight) you can read how to find out without rushing it.
`,
    },
    light: {
      slug: 'light-darts',
      h1: 'The best light darts, up to 21 grams',
      title: 'Best light darts, up to 21 grams: are they for you?',
      description:
        'A light dart is easier on your arm and leaves your hand quickly. These are the best sets up to 21 grams, and this is how you’ll notice if they suit you.',
      text: `
With a light dart you don’t have to push. Your arm does a little and the dart does the rest, which is pleasant if you play all evening or simply throw with an arc. These are our favourites up to 21 grams.

{list}

## Is a light dart something for you?
Often it is if you have small hands, or if your darts keep landing low because your arm gets tired. A light dart does tell you straight away when you let go of it carelessly, so it takes some getting used to.

Don’t think light darts are only for beginners. Gian van Veen throws 21 grams, and he’s one of the best players in the world. If you can’t decide, let [your hand](scan) have the final say.
`,
    },
  },
  de: {
    cheap: {
      slug: 'gute-darts-bis-50-euro',
      h1: 'Gute Darts bis 50 Euro',
      title: 'Gute Darts bis 50 Euro, die ihr Geld wert sind',
      description:
        'Für weniger als 50 Euro bekommst du Darts, an denen du jahrelang Freude hast. Diese Sets passen zu den meisten Händen, mit Foto und Preisklasse.',
      text: `
Du musst keine hundert Euro ausgeben, um Spaß am Werfen zu haben. Diese Darts kosten weniger als fünfzig Euro und passen zu den meisten Händen, du machst damit also nicht viel verkehrt.

{list}

## Was fehlt im Vergleich zu einem teuren Set?
Vor allem etwas Feinschliff. Ein teureres Barrel ist bei gleichem Gewicht oft ein bisschen dünner und schöner beschichtet, aber besser wirfst du damit nicht von allein. Für fünfzig Euro gibt es sogar Sets mit neunzig Prozent [Wolfram](tungsten), und damit werfen auch die Profis.

Achte also lieber auf die Form als auf den Preis. Weißt du nicht, welche Form zu dir passt, dann lass uns kurz [auf deine Hand schauen](scan), und wir suchen dir auch in dieser Preisklasse den besten Dart heraus.
`,
    },
    cheapPros: {
      slug: 'profi-darts-bis-50-euro',
      h1: 'Darts von deinem Lieblingsprofi bis 50 Euro',
      title: 'Darts von deinem Lieblingsprofi für unter 50 Euro',
      description:
        'Der echte Dart eines Profis ist teuer, aber oft gibt es ein günstigeres Set mit seinem Namen. Diese kosten unter 50 Euro, von Littler bis van Gerwen.',
      text: `
Der Dart, mit dem ein Profi im Fernsehen wirft, kostet schnell mehr als hundert Euro. Zum Glück gibt es meistens auch ein günstigeres Set mit demselben Namen, und als Geschenk macht das genauso viel Freude.

{list}

## Ist das dann derselbe Dart?
Nein, da sind wir ehrlich. Die günstigsten Sets sind aus Messing, und weil das leichter ist, ist das Barrel deutlich dicker als das des Profis. Für einen Geburtstag oder ein paar Runden im Keller ist das völlig in Ordnung. Wirfst du jede Woche, dann nimm lieber ein Set aus Wolfram, denn das liegt schlanker in der Hand.

Du willst wissen, womit sie auf der Bühne werfen? Das steht bei [den Darts der Profis](pros).
`,
    },
    bigHands: {
      slug: 'darts-fuer-grosse-haende',
      h1: 'Darts für große Hände',
      title: 'Darts für große Hände: Hier hast du was in der Hand',
      description:
        'Fühlt sich ein Dart in deiner Hand wie ein Zahnstocher an? Diese Darts sind etwas dicker oder schwerer und liegen deshalb besser in großen Händen.',
      text: `
Mit großen Händen fühlt sich ein normaler Dart schnell wie ein Zahnstocher an. Du drückst fester zu als nötig, und das merkst du am Wurf. Bei diesen Darts hast du etwas mehr in der Hand.

{list}

## Worauf achtest du bei großen Händen?
Vor allem auf die Dicke. Ab etwa sieben Millimetern hast du wirklich etwas zwischen den Fingern, und so ein Barrel darf auch mehr wiegen, ohne dass es lang wird. Wirfst du mit drei oder vier Fingern, dann nimm eines ab fünfzig Millimetern, sonst kommen sie sich in die Quere.

Gerechnet haben wir hier mit einer Hand von knapp 21 Zentimetern, vom Handgelenk bis zur Spitze des Mittelfingers. Ist deine anders gebaut, dann rechnen wir es gern [für deine Hand](scan) aus.
`,
    },
    smallHands: {
      slug: 'darts-fuer-kleine-haende',
      h1: 'Darts für kleine Hände',
      title: 'Darts für kleine Hände, die nicht klobig sind',
      description:
        'In einer kleinen Hand fühlt sich ein schwerer, dicker Dart klobig an. Diese schlankeren und leichteren Darts liegen besser, für jedes Budget ein paar.',
      text: `
In einer kleinen Hand ist ein normaler Dart schnell ein unhandliches Ding. Er ist zu schwer für deine Finger, und du lässt ihn nie ganz sauber los. Mit diesen schlankeren Darts geht das viel leichter.

{list}

## Worauf achtest du bei kleinen Händen?
Nimm lieber zwei Gramm weniger als deine Freunde, also eher 21 Gramm als 23. Deine Finger haben dann weniger zu tun, und du hältst den ganzen Abend durch. Ein dünnes Barrel hilft auch, weil Daumen und Finger leicht herumkommen.

Gerechnet haben wir hier mit einer Hand von knapp 17 Zentimetern. Kaufst du für ein Kind, dann warte mit dem teuren Set noch ein bisschen, denn diese Hand wächst noch. Bei einer erwachsenen Hand [schauen wir gern genau nach](scan).
`,
    },
    twoFingers: {
      slug: 'darts-fuer-zwei-finger',
      h1: 'Darts, wenn du mit zwei Fingern wirfst',
      title: 'Welche Darts passen zum Griff mit zwei Fingern?',
      description:
        'Hältst du den Dart nur mit Daumen und Zeigefinger, dann muss er an einer Stelle richtig gut liegen. Diese Darts passen am besten zum Zwei-Finger-Griff.',
      text: `
Du hältst deinen Dart zwischen Daumen und Zeigefinger, und das war’s. Das wirft sich herrlich locker, solange das Barrel nicht zu lang ist und deine Finger immer dieselbe Stelle finden. Such dir diese Stelle in der Mitte, denn vorne oder hinten dreht sich ein Dart zwischen zwei Fingern schnell weg. Diese Darts sind dafür gut geeignet.

{list}

## Warum kein langes Barrel?
Weil es dir nichts bringt. Mit zwei Fingern nutzt du nur ein kleines Stück vom Dart, und der Rest hängt einfach mit dran. Bei einem kürzeren Barrel sitzt das Gewicht nah an deinen Fingern, und der Dart geht ruhiger weg.

Rutscht er trotzdem ab und zu, dann hilft [etwas mehr Grip](strongGrip) oft besser als festeres Zudrücken. Und wenn du überlegst, doch einen dritten Finger dazuzunehmen, dann probier es einfach einen Abend lang aus, denn viele werfen damit ruhiger.
`,
    },
    strongGrip: {
      slug: 'darts-mit-viel-grip',
      h1: 'Darts mit viel Grip',
      title: 'Darts mit viel Grip, wenn sie dir aus der Hand rutschen',
      description:
        'Rutschen deine Darts weg, sobald die Finger warm werden? Diese Barrels haben scharfe Rillen oder sind rau gefräst, du musst sie also nicht zerquetschen.',
      text: `
Warme Finger, volle Kneipe, und der Dart rutscht genau dann weg, wenn es darauf ankommt. Da willst du ein Barrel, das dich festhält und nicht umgekehrt. Diese Darts haben alle kräftige Rillen.

{list}

## Kann es auch zu viel Grip sein?
Ja, das geht. Bleibt der Dart beim Loslassen an deinen Fingern hängen, dann geht er schief weg, und du hast mehr Grip, als du brauchst. Mit trockenen Händen passiert das schneller. Wie du den Unterschied spürst, liest du bei [Grip und Rändelung](grip).

Mach auch deine alten Darts erst einmal sauber, denn eine schmutzige Rille greift nicht mehr. Rutschen sie danach immer noch, dann ist ein raueres Barrel eine gute Idee.
`,
    },
    heavy: {
      slug: 'schwere-darts',
      h1: 'Schwere Darts ab 26 Gramm',
      title: 'Schwere Darts ab 26 Gramm: Für wen sind sie gut?',
      description:
        'Ein schwerer Dart fliegt ruhig und bleibt gut auf seiner Bahn. Hier sind die besten Sets ab 26 Gramm, und so merkst du, ob sie zu dir passen.',
      text: `
Ein schwerer Dart macht sein eigenes Ding. Er fliegt ruhig, landet fest und verzeiht dir einen kleinen Fehler im Wurf. Ab 26 Gramm merkst du das richtig, und diese Darts würden wir uns dann zuerst ansehen.

{list}

## Ist ein schwerer Dart etwas für dich?
Wirfst du hart und gerade oder hast du große Hände, dann stehen die Chancen gut. Wirfst du eher mit einem schönen Bogen, dann muss dein Arm den ganzen Abend kräftig arbeiten, und gegen Ende landen die Darts oft zu tief.

Spring nicht in einem Zug von 22 auf 28 Gramm. Zwei Gramm mehr merkst du schon beim ersten Wurf, und bei der Frage, [welches Gewicht du nehmen sollst](weight), liest du, wie du das in Ruhe herausfindest.
`,
    },
    light: {
      slug: 'leichte-darts',
      h1: 'Leichte Darts bis 21 Gramm',
      title: 'Leichte Darts bis 21 Gramm: Für wen sind sie gut?',
      description:
        'Ein leichter Dart schont deinen Arm und geht flott aus der Hand. Hier sind die besten Sets bis 21 Gramm, und so merkst du, ob sie zu dir passen.',
      text: `
Mit einem leichten Dart musst du nicht schieben. Dein Arm macht ein bisschen, der Dart macht den Rest, und das ist angenehm, wenn du den ganzen Abend spielst oder einfach mit einem Bogen wirfst. Das sind unsere Favoriten bis 21 Gramm.

{list}

## Ist ein leichter Dart etwas für dich?
Oft ja, wenn du kleine Hände hast oder wenn deine Darts immer tiefer landen, weil der Arm müde wird. Ein leichter Dart zeigt dir allerdings sofort, wenn du ihn unsauber loslässt, daran musst du dich kurz gewöhnen.

Glaub nicht, dass leichte Darts nur etwas für Anfänger sind. Gian van Veen wirft 21 Gramm und gehört zu den besten Spielern der Welt. Wenn du unsicher bist, lass [deine Hand](scan) entscheiden.
`,
    },
  },
};
