import type { Site } from './types';

export const nl: Site = {
  lang: 'nl',
  locale: 'nl_NL',
  hub: {
    slug: '',
    title: 'Darts kiezen: gidsen van DartFit',
    description:
      'Welke dart past bij jou? Gidsen over dartgewicht, barrelvorm, grip en hoe DartFit darts bij je hand zoekt. Ook: darts kopen als cadeau.',
    h1: 'Gidsen voor het kiezen van darts',
    intro:
      'Korte, eerlijke gidsen om een dart te vinden die bij je past: welk gewicht, welke barrelvorm bij je grip hoort en hoe DartFit je hand scant om je te matchen met {darts} echte darts.',
  },
  ui: {
    cta: 'Vind mijn dart',
    ctaSub: 'Je weet in ongeveer een minuut welke darts het best in je hand liggen.',
    ctaGift: 'Koop je voor iemand anders?',
    related: 'Meer gidsen',
    faq: 'Veelgestelde vragen',
    updated: 'Laatst bijgewerkt',
    home: 'DartFit',
    guides: 'Gidsen',
    disclosure: 'Winkellinks kunnen ons commissie opleveren. Dat verandert de ranglijst nooit.',
    langName: 'Nederlands',
    skip: 'Naar de inhoud',
    welcome: {
      kicker: 'Eindelijk een goede toepassing van AI',
      title: 'Welkom bij Find Your Darts',
      sub: 'Ons handmodel vertelt je welke dart wiskundig het best bij jouw hand past.',
      cta: 'Meet mijn hand',
    },
  },
  pages: [
    {
      key: 'guide',
      slug: 'welke-dart-past-bij-mij',
      title: 'Zo kies je darts die echt lekker in je hand liggen',
      description:
        'Je hoeft niet te kopiëren wie gisteren op tv won. Een vriendelijke gids om het gewicht, de lengte en de grip te vinden die bij jouw worp passen.',
      h1: 'Welke dart past bij mij?',
      answer:
        'De dart die bij je past, is de dart waarvan het gewicht, de lengte, de dikte, de barrelvorm en de grip passen bij je hand en bij hoe je vasthoudt en gooit. Een goed startpunt voor steeltip is 22 tot 24 gram ({share2224} van de {darts} darts in onze catalogus zit daartussen), een barrel die lang genoeg is voor de vingers waarmee je grijpt, en een vorm die past bij waar je hem vasthoudt. DartFit rekent dit voor je uit: je scant je hand met je telefoon, beantwoordt vijf vragen en krijgt je ideale dart plus de echte darts die er het dichtst bij komen, in drie prijsklassen.',
      sections: [
        {
          h2: 'Wat maakt dat een dart bij je past?',
          p: [
            'Vijf dingen bepalen hoe een dart in je hand ligt. De rest (kleur, merk, de prof op de doos) is smaak.',
          ],
          list: [
            'Gewicht: hoeveel kracht de worp kost en hoe stabiel de dart vliegt. Steeltip darts wegen meestal 18 tot 26 gram; het midden van onze catalogus is {medW} gram.',
            'Lengte: je vingers hebben ruimte nodig. Met twee vingers op de barrel werkt een kortere barrel, met vier wil je een langere. De mediane barrel in onze catalogus is {medL} mm.',
            'Dikte (diameter): een brede hand wil vaak een iets dikkere barrel, een smalle hand een dunnere. De meeste barrels zijn {q25D} tot {q75D} mm.',
            'Barrelvorm: recht, torpedo, bomb, taps of scalloped. De vorm legt het gewicht waar je vingers zitten.',
            'Grip (knurling): van glad tot ruw. Ruwe grip helpt als de dart wegglijdt; te scherp vermoeit je vingers.',
          ],
        },
        {
          h2: 'Hoe vind ik een dart die bij mijn hand past?',
          p: [
            'In een winkel laat een fitter je darts proberen tot er een goed voelt. Dat werkt, maar de meeste mensen kopen online en kunnen niets proberen. DartFit geeft je daarom een goed onderbouwd startpunt:',
          ],
          list: [
            'Meet je hand: houd hem voor de camera van je telefoon en die vindt 21 punten op je hand; je lengte bepaalt de maat. Een pasje ernaast (85,6 × 53,98 mm) werkt als liniaal en maakt het preciezer. Het beeld verlaat je telefoon nooit.',
            'Beantwoord vijf vragen: je lengte, waar je de dart vasthoudt, met hoeveel vingers, hoe hij vliegt en hoeveel grip je fijn vindt.',
            'Zie je ideale dart: gewicht, lengte, dikte, vorm en balans, op schaal getekend.',
            'Vergelijk echte darts: elke dart in de catalogus krijgt een matchscore (pasvorm, stijl en totaal), met de beste match in budget, standaard en premium.',
          ],
        },
        {
          h2: 'Waar je de dart vasthoudt, bepaalt de vorm',
          p: [
            'Wie de dart voorin vasthoudt, wil het gewicht meestal naar voren: een torpedo of een barrel die voorzwaar is. In het midden vasthouden past bij een rechte barrel. Achterin vasthouden past bij een tapse barrel, die voorin dik is en achterin ruimte laat voor je vingers. Je hand stuurt dit verder bij: korte vingers voor je handpalm en een compacte grip neigen naar een bomb of torpedo, lange vingers die zich over de barrel spreiden naar recht.',
          ],
          table: {
            caption: 'Barrelvormen in de DartFit-catalogus ({darts} steeltip darts)',
            head: ['Vorm', 'Waar het gewicht zit', 'Past bij'],
            rows: [
              [
                'Recht ({straightPct} van de darts)',
                'Gelijk over de barrel',
                'Grip in het midden, lange vingers',
              ],
              ['Torpedo', 'Voorin, smaller naar achteren', 'Grip voorin'],
              ['Bomb', 'Eén dik punt in het midden', 'Compacte grip, korte vingers'],
              ['Taps', 'Voorin, dunner naar achteren', 'Grip achterin'],
              ['Scalloped', 'Recht met een taille voor je vingers', 'Spelers die een vaste plek willen'],
            ],
          },
        },
        {
          h2: 'Welke darts zijn het beste voor beginners?',
          p: [
            'Begin in het midden: ongeveer 22 tot 24 gram, een rechte barrel van rond de 50 mm en een gemiddelde grip, in 90% tungsten. Dat vergeeft veel terwijl je je grip vindt, en de meeste darts zijn daaromheen gebouwd ({w90Pct} van onze catalogus is 90% tungsten). Weet je eenmaal waar je de dart vasthoudt en hoe hij vliegt, dan wijst een fitting je naar iets persoonlijkers.',
          ],
        },
      ],
      faq: [
        [
          'Welke dart past bij mij?',
          'De dart waarvan gewicht, lengte, dikte, vorm en grip passen bij je hand en je grip. DartFit scant je hand met je telefoon, stelt vijf vragen en zet {darts} echte darts op volgorde van hoe goed ze bij je passen.',
        ],
        [
          'Hoe vind ik een dart die bij me past?',
          'Scan je hand met DartFit en beantwoord vijf vragen over je grip en worp. Je krijgt je ideale dart en de echte darts (dartpijlen) die er het best bij passen, per prijsklasse.',
        ],
        [
          'Welke darts moet ik kopen?',
          'Koop darts die bij je hand en grip passen, niet de dart van je favoriete prof. Weet je het niet, begin dan met 22 tot 24 gram, een rechte barrel en 90% tungsten.',
        ],
        [
          'Kan ik een passende dart vinden zonder hem te proberen?',
          'Je kunt dichtbij komen. Een fitting op basis van je handmaat en grip geeft je een korte lijst die past; de laatste keuze is nog steeds hoe hij voelt als je gooit.',
        ],
        [
          'Maakt de grootte van mijn hand uit voor darts?',
          'Ja, vooral voor lengte en dikte: langere vingers willen een langere barrel, een bredere hand vaak een iets dikkere. Op het gewicht heeft je handmaat minder effect.',
        ],
        [
          'Is DartFit gratis?',
          'Ja. De fitting is gratis. Koop je via een winkellink, dan kunnen wij commissie krijgen; dat verandert de ranglijst nooit.',
        ],
        [
          'Wat gebeurt er met de foto van mijn hand?',
          'Die verlaat je telefoon nooit. Je hand wordt op je toestel herkend en alleen de maten in millimeters worden gebruikt.',
        ],
      ],
    },
    {
      key: 'algorithm',
      slug: 'hoe-werkt-dartfit',
      title: 'Zo meet DartFit je hand (zonder raketwetenschap)',
      description:
        'Benieuwd hoe een scan van je hand ons helpt je darts te kiezen? Kijk even hoe we je vingers meten en {darts} echte darts vergelijken.',
      h1: 'Hoe het DartFit-algoritme je dart kiest',
      answer:
        'DartFit meet je hand met de camera van je telefoon; je lengte bepaalt de maat, en met een pasje ernaast wordt die exact. Samen met je antwoorden wordt dat een schatting van het gewicht, de lengte en de dikte die bij je passen, elk met een onzekerheid. Een natuurkundig model van een echte barrel (dichtheid van tungsten, boringen, vorm) zorgt dat je ideale dart ook echt gemaakt kan worden. Daarna krijgt elke dart in de catalogus een matchscore ten opzichte van dat ideaal.',
      sections: [
        {
          h2: 'Stap 1: je hand meten',
          p: [
            'Je telefoon herkent 21 punten op je hand (met MediaPipe), en je lengte bepaalt hoe groot die is. Een pasje ernaast is altijd 85,6 × 53,98 mm (ISO/IEC 7810 ID-1) en maakt de maat exact. DartFit neemt de mediaan van veel beelden en gooit uitschieters weg. Het beeld verlaat je telefoon nooit; we gebruiken alleen de maten in millimeters.',
            'Geen pasje bij de hand? Je kunt ook zonder scannen; DartFit houdt dan alleen de verhoudingen van je hand over, schat de grootte uit je lengte en zegt erbij dat het minder precies is.',
          ],
        },
        {
          h2: 'Stap 2: van antwoorden naar maten',
          p: [
            'Elke aanwijzing is een schatting met een onzekerheid: je handmaat, waar je de dart vasthoudt, met hoeveel vingers, hoe hij vliegt en hoeveel grip je fijn vindt. DartFit combineert ze op gewicht van hun zekerheid. Het startpunt voor steeltip is 22 gram; je hand en je worp schuiven het van daaruit.',
          ],
          list: [
            'De lengte volgt je vingers: ongeveer 44 mm met twee vingers op de barrel, 48 mm met drie en 52 mm met vier, bijgesteld voor je vingerlengte en waar je vasthoudt.',
            'De dikte volgt je hand: rond de 6,8 mm, iets dikker voor brede handen.',
            'Zonder scan schatten we je hand uit je lengte (een hand is gemiddeld ongeveer 10,75% van je lichaamslengte).',
          ],
        },
        {
          h2: 'Stap 3: natuurkunde, zodat je ideale dart kan bestaan',
          p: [
            'Gewicht, lengte en dikte hangen samen: een barrel is metaal met een dichtheid. DartFit rekent een barrel door met de dichtheid van tungstenlegeringen (ASTM B777), de boringen voor punt en schroefdraad en het profiel. Gekalibreerd op 34 rechte barrels voorspelt het hun opgegeven gewicht binnen ongeveer 7%. Kan je wens niet in 90% tungsten, dan probeert het 95%; darts waarvan het opgegeven gewicht niet bij de maten past, worden niet aangeraden tot ze gecontroleerd zijn.',
          ],
        },
        {
          h2: 'Stap 4: je ideale barrel en zijn vorm',
          p: [
            'DartFit zoekt het profiel (hoe ver voor- en achterkant taps toelopen) dat precies je gewicht haalt en het zwaartepunt legt waar je grip het wil, met een voorkeur voor de vorm die je grip en je hand aangeven: torpedo bij een grip voorin, recht in het midden, taps achterin, bomb bij een compacte grip met korte vingers.',
          ],
        },
        {
          h2: 'Stap 5: de matchscore',
          p: [
            'Elke echte dart krijgt per maat een afstand tot je ideaal, in standaardafwijkingen en gewogen naar hoeveel je het verschil zou voelen. Dat worden drie getallen: pasvorm (gewicht, lengte, dikte), stijl (type barrel, grip, balans) en het totaal. In je resultaat staat het beste totaal per prijsklasse: budget (tot €50), standaard (tot €80) en premium.',
          ],
        },
        {
          h2: 'Wat DartFit niet beweert',
          p: [
            'Er bestaat geen onderzoek dat handmaat omzet in het perfecte dartgewicht. DartFit geeft je een onderbouwd startpunt en een korte lijst om te proberen, met de redenen erbij. Elke vuistregel in het model staat met zijn bron op de methodepagina in de app, en we stellen ze bij met wat spelers ons na hun aankoop vertellen.',
          ],
        },
      ],
      faq: [
        [
          'Hoe nauwkeurig is DartFit?',
          'Het pasje maakt van de foto echte millimeters en DartFit neemt de mediaan van veel beelden; we controleren het tegen handen die met een meetlint zijn gemeten. De barrelnatuurkunde voorspelt opgegeven gewichten binnen ongeveer 7%. De stap van hand naar perfect gewicht is een onderbouwde schatting, geen wet; daarom krijg je een korte lijst.',
        ],
        [
          'Waarom een pasje?',
          'Elk pasje is even groot (85,6 × 53,98 mm), dus daarmee kan een telefoonfoto in echte millimeters meten.',
        ],
        [
          'Welke darts zitten in de catalogus?',
          '{darts} steeltip darts ({models} modellen) van {brands} merken, waaronder Target, Winmau, Red Dragon, Unicorn, Harrows en Bulls.',
        ],
        [
          'Bewaart DartFit mijn foto?',
          'Nee. Je hand wordt op je telefoon herkend en alleen de maten worden gebruikt.',
        ],
      ],
    },
    {
      key: 'why',
      slug: 'waarom-een-passende-dart',
      title: 'Waarom de juiste barrel darten zoveel makkelijker maakt',
      description:
        'Landen je darts scheef, ketsen ze op de draad of glippen ze uit je vingers? Dan ligt het vaak aan de vorm van de barrel en niet aan je richten.',
      h1: 'Waarom je een dart wilt die bij je past',
      answer:
        'Met een dart die bij je hand past, pak je hem elke worp op dezelfde manier vast, en daar is constant darten op gebouwd. Is de barrel te kort, dan zitten je vingers op elkaar; te lang, en ze schuiven naar de shaft. Te zwaar vermoeit je arm, te licht laat elke kleine fout zien. Een passende dart haalt die variabelen weg, zodat je oefening in je worp gaat en niet in vechten met je dart.',
      sections: [
        {
          h2: 'Wat doet een dart die niet past?',
          list: [
            'Te kort voor je grip: je vingers raken de shaft of de punt, en je grip verschuift van worp tot worp.',
            'Te lang: het gewicht zit weg van je vingers en de dart wiebelt uit je hand.',
            'Te zwaar: je duwt in plaats van gooit, en je arm wordt moe in een lange avond.',
            'Te licht: elke kleine verandering in je release zie je op het bord.',
            'Grip te glad of te scherp: de dart glipt weg, of blijft aan je vingers hangen bij het loslaten.',
          ],
        },
        {
          h2: 'Waarom constant gooien begint bij je grip',
          p: [
            'Darten is één beweging steeds herhalen. Dat lukt alleen als je zonder te kijken elke keer dezelfde grip vindt. Een barrel waarvan de lengte bij je vingers past en waarvan de vorm het gewicht onder je vingers legt, geeft je die vaste plek.',
          ],
        },
        {
          h2: 'Word ik beter met een betere dart?',
          p: [
            'Niet vanzelf. Een passende dart voegt geen talent toe; hij haalt weerstand weg. Spelers merken het vaak als een dart die meteen "goed ligt", waardoor oefenen meer oplevert. Gooi je al jaren met dezelfde darts en voelen ze goed, houd ze dan.',
          ],
        },
        {
          h2: 'Hoe weet ik of mijn darts passen?',
          list: [
            'Je vindt je grip zonder te kijken.',
            'Je vingers zitten op de barrel, niet op de shaft of de punt.',
            'De dart verlaat je hand schoon, zonder te blijven hangen.',
            'Je arm is niet moe na een lange avond.',
          ],
          after: [
            'Klopt een van deze niet, dan is een fitting van een minuut de moeite waard. DartFit vergelijkt je hand en grip met {darts} echte darts.',
          ],
        },
      ],
      faq: [
        [
          'Waarom maakt het gewicht van een dart uit?',
          'Het gewicht bepaalt hoeveel kracht de worp kost en hoe stabiel de dart vliegt. Te zwaar vermoeit, te licht laat kleine fouten zien.',
        ],
        [
          'Gooien profs met gefitte darts?',
          'Profs gooien meestal een signature-dart die rond hun eigen grip is gebouwd. DartFit laat zien welke prof hetzelfde type dart gooit als jij.',
        ],
        [
          'Hoe vaak moet ik van dart wisselen?',
          'Alleen als iets niet past: je grip verschuift, de dart glipt of je arm wordt moe. Vaak wisselen maakt het moeilijker om een herhaalbare worp op te bouwen.',
        ],
      ],
    },
    {
      key: 'weight',
      slug: 'welk-gewicht-dart',
      title: 'Gooi je beter met 21, 23 of 26 gram darts?',
      description:
        'De meeste spelers voelen zich thuis tussen 22 en 24 gram, maar een paar gram meer of minder kan je worp flink veranderen, dus zo vind je jouw gewicht.',
      h1: 'Welk gewicht dart moet ik nemen?',
      answer:
        'Begin bij steeltip tussen de 22 en 24 gram: {share2224} van de {darts} darts in de DartFit-catalogus zit daartussen en de mediaan is {medW} gram. Een vlakke, snelle worp past vaak bij een iets zwaardere dart, een worp met een boog bij een iets lichtere. Je huidige dart is de beste aanwijzing: voelt hij te licht of te zwaar, schuif dan ongeveer 2 gram op.',
      sections: [
        {
          h2: 'Hoe zwaar zijn de meeste darts?',
          table: {
            caption: 'Gewichten in de DartFit-catalogus ({darts} steeltip darts)',
            head: ['', 'Gewicht'],
            rows: [
              ['Lichtste', '{minW} g'],
              ['Een kwart van de darts tot', '{q25W} g'],
              ['Mediaan', '{medW} g'],
              ['Driekwart tot', '{q75W} g'],
              ['Zwaarste', '{maxW} g'],
            ],
          },
        },
        {
          h2: 'Wat bepaalt het juiste gewicht voor jou?',
          list: [
            'Hoe de dart vliegt: een vlakke, directe worp past vaak bij iets meer gewicht, een hoge boog bij iets minder.',
            'Je hand: grotere handen kunnen vaak iets meer gewicht aan; het effect is klein.',
            'Je huidige dart: voelt hij te licht of te zwaar, dan moet de volgende ongeveer 2 gram zwaarder of lichter.',
            'Vermoeidheid: wordt je arm moe in lange avonden, kies dan lichter.',
          ],
        },
        {
          h2: 'Zware of lichte darts: wat is beter?',
          p: [
            'Geen van beide. Zwaardere darts vliegen stabieler en vangen kleine fouten op, maar kosten meer kracht. Lichtere darts vragen een preciezere release. Het juiste gewicht is het gewicht dat je de hele avond op dezelfde manier kunt gooien.',
          ],
        },
        {
          h2: 'Waarom het tungstenpercentage uitmaakt',
          p: [
            'Tungsten is heel zwaar voor zijn formaat, dus meer tungsten betekent een slankere barrel bij hetzelfde gewicht. 90% tungsten is de standaard ({w90Pct} van onze catalogus); met 95% blijft een zware dart slank. Messing darts zijn goedkoper, maar veel dikker bij hetzelfde gewicht.',
          ],
        },
      ],
      faq: [
        [
          'Welk gewicht dart is goed voor een beginner?',
          'Ongeveer 22 tot 24 gram bij steeltip. Dat is het midden van de markt en vergeeft veel terwijl je je grip vindt.',
        ],
        [
          'Zijn darts van 18 gram te licht?',
          'Niet als ze bij je worp passen. Lichte darts passen bij een snelle, precieze release; de meeste spelers beginnen zwaarder.',
        ],
        [
          'Wat is het maximale gewicht van een steeltip dart?',
          'Volgens de WDF-regels mag een steeltip dart tot 50 gram wegen, en bij toernooien van de PDC tot 40 gram, maar bijna alle darts in de winkel wegen 18 tot 30 gram.',
        ],
      ],
    },
    {
      key: 'gift',
      slug: 'darts-als-cadeau',
      title: 'Darts als cadeau: kies darts die echt in de hand liggen',
      description:
        'Je weet binnen een minuut welke darts in de hand van je vader, vriendin of collega liggen, gekozen uit echte sets. Diegene hoeft er niet bij te zijn.',
      h1: 'Darts kopen voor een ander',
      answer:
        'Je weet binnen een minuut welke darts in zijn of haar hand liggen, gekozen uit {darts} echte sets. Je hebt degene voor wie je koopt er niet bij nodig. Je ziet de best passende dart in drie prijsklassen en kunt hem meteen bestellen.',
      faqSections: true,
      sections: [
        {
          h2: 'Hoe weet ik welke darts bij iemand passen?',
          p: [
            'Een dart past als het gewicht, de lengte, de dikte en de vorm van de barrel bij de hand en de worp van diegene horen. Dat hoef je niet zelf uit te zoeken. DartFit schat de maat van de hand uit de lichaamslengte en het handtype, tekent de ideale dart en vergelijkt die met {darts} echte sets.',
            'Weet je waar diegene de dart vasthoudt en hoe hij vliegt, dan wordt het advies scherper. Weet je dat niet, kies dan "Weet ik niet"; DartFit neemt dan het antwoord dat het vaakst voorkomt en kiest een veilige middenweg.',
          ],
        },
        {
          h2: 'Welk gewicht darts moet ik kopen als cadeau?',
          p: [
            'Als je niets weet, is een set van {q25W} tot {q75W} gram een veilige keuze, want daar zit de middelste helft van de {darts} darts in onze catalogus. Zwaardere darts vergeven een onrustige worp, maar worden zwaar op een lange avond. Gooit diegene al met eigen darts, kijk dan stiekem naar het gewicht op de doos.',
          ],
        },
        {
          h2: 'Kan ik darts cadeau geven zonder de hand van de ontvanger te scannen?',
          p: [
            'Ja, en daar is deze vragenlijst precies voor gemaakt. Wie darts koopt voor zijn vader of zijn vriendin, kan hun hand niet scannen, maar weet wel ongeveer hoe lang ze zijn. Uit die lengte en het handtype schat DartFit hoe groot de hand is, dus een scan of een pasje is helemaal niet nodig.',
          ],
        },
        {
          h2: 'Wat is een goed cadeau voor iemand die net begint met darten?',
          p: [
            'Een goed eerste cadeau is een set van 80 of 90% tungsten van ongeveer 22 tot 24 gram met een rechte barrel. Die vergeeft een grip die nog niet vastligt. Reken op ongeveer €30 tot €60, en doe er een setje reserveflights en -shafts bij, want die gaan in het begin snel stuk.',
          ],
        },
        {
          h2: 'Hoe meet je handgrootte voor darts?',
          p: [
            'DartFit meet een hand met de camera van je telefoon. Ligt er een pasje op bankpasformaat naast (85,6 × 54 mm), zoals een bankpas, klantenkaart of ID-kaart, dan wordt de maat exact. Voor een cadeau schatten we de maat uit de lichaamslengte, omdat de hand van diegene er meestal niet bij is.',
            'Met een liniaal meet je de handlengte van de plooi bij de pols tot de top van de middelvinger.',
          ],
        },
        {
          h2: 'Kan ik darts ruilen als ze toch niet bevallen?',
          p: [
            'Meestal wel. Koop je online bij een winkel in de EU, dan mag je de darts binnen 14 dagen na ontvangst zonder opgaaf van reden terugsturen. Bekijken mag, maar als er al mee gegooid is, mag de winkel een deel van het geld inhouden. Rond de feestdagen geven veel winkels langer de tijd, dus kijk in hun voorwaarden.',
            'In een gewone winkel is ruilen geen recht maar een service van de winkel. Vraag bij het kopen dus of ruilen kan, en bewaar de bon.',
          ],
        },
      ],
      faq: [
        [
          'Wat als ik niet weet hoe diegene gooit?',
          'Kies dan "Weet ik niet". DartFit neemt het antwoord dat het vaakst voorkomt en laat een veilige keuze in het midden zien.',
        ],
        [
          'Welke prijsklasse is een goed cadeau?',
          'Voor de meeste cadeaus is standaard (tot €80) de beste keuze: 90% tungsten, slank en duurzaam. DartFit laat ook de beste budgetdart (tot €50) en de beste premiumdart zien.',
        ],
      ],
    },
  ],
};
