import type { Site } from './types';

export const de: Site = {
  lang: 'de',
  locale: 'de_DE',
  hub: {
    slug: '',
    title: 'Darts auswählen: Ratgeber von DartFit',
    description:
      'Welcher Dart passt zu dir? Ratgeber zu Dartgewicht, Barrelform, Grip und wie DartFit Darts zu deiner Hand findet. Auch: Darts als Geschenk.',
    h1: 'Ratgeber zur Wahl deiner Darts',
    intro:
      'Kurze, ehrliche Ratgeber, um einen Dart zu finden, der zu dir passt: welches Gewicht, welche Barrelform zu deinem Griff gehört und wie DartFit deine Hand scannt, um dich mit {darts} echten Darts abzugleichen.',
  },
  ui: {
    cta: 'Meinen Dart finden',
    ctaSub: 'In etwa einer Minute weißt du, welche Darts dir am besten in der Hand liegen.',
    ctaGift: 'Kaufst du für jemand anderen?',
    related: 'Weitere Ratgeber',
    faq: 'Häufige Fragen',
    updated: 'Zuletzt aktualisiert',
    home: 'DartFit',
    guides: 'Ratgeber',
    disclosure: 'Shop-Links können uns eine Provision bringen. Das ändert nie die Rangfolge.',
    langName: 'Deutsch',
    skip: 'Zum Inhalt',
    welcome: {
      kicker: 'Endlich eine gute Anwendung von KI',
      title: 'Willkommen bei Find Your Darts',
      sub: 'Unser Handmodell sagt dir, welcher Dart mathematisch am besten zu deiner Hand passt.',
      cta: 'Hand messen',
    },
  },
  pages: [
    {
      key: 'guide',
      slug: 'welcher-dart-passt-zu-mir',
      title: 'Welcher Dart passt zu mir? Darts passend zur Hand finden',
      description:
        'So findest du Darts, die zu dir passen: Gewicht, Länge, Dicke, Barrelform und Grip, abgestimmt auf deine Hand und deinen Griff. Kostenlos mit DartFit.',
      h1: 'Welcher Dart passt zu mir?',
      answer:
        'Zu dir passt der Dart, dessen Gewicht, Länge, Dicke, Barrelform und Grip zu deiner Hand und zu deinem Griff und Wurf passen. Ein guter Start für Steeldarts sind 22 bis 24 Gramm ({share2224} der {darts} Darts in unserem Katalog liegen in diesem Bereich), ein Barrel, das lang genug für die Finger ist, mit denen du greifst, und eine Form, die dazu passt, wo du ihn hältst. DartFit rechnet das für dich aus: Du scannst deine Hand mit dem Handy, beantwortest fünf Fragen und bekommst deinen idealen Dart plus die echten Darts, die ihm am nächsten kommen, in drei Preisklassen.',
      sections: [
        {
          h2: 'Was macht einen passenden Dart aus?',
          p: [
            'Fünf Dinge bestimmen, wie ein Dart in der Hand liegt. Der Rest (Farbe, Marke, der Profi auf der Packung) ist Geschmackssache.',
          ],
          list: [
            'Gewicht: wie viel Kraft der Wurf kostet und wie stabil der Dart fliegt. Steeldarts wiegen meist 18 bis 26 Gramm; die Mitte unseres Katalogs liegt bei {medW} Gramm.',
            'Länge: deine Finger brauchen Platz. Mit zwei Fingern am Barrel reicht ein kürzerer, mit vier willst du einen längeren. Der mittlere Barrel in unserem Katalog misst {medL} mm.',
            'Dicke (Durchmesser): eine breite Hand mag oft einen etwas dickeren Barrel, eine schmale Hand einen dünneren. Die meisten Barrels haben {q25D} bis {q75D} mm.',
            'Barrelform: gerade, Torpedo, Bomb, konisch oder scalloped. Die Form legt das Gewicht dorthin, wo deine Finger sind.',
            'Grip (Rändelung): von glatt bis rau. Rauer Grip hilft, wenn der Dart rutscht; zu scharf ermüdet die Finger.',
          ],
        },
        {
          h2: 'Wie finde ich einen Dart, der zu meiner Hand passt?',
          p: [
            'Im Laden lässt dich ein Berater Darts ausprobieren, bis einer passt. Das funktioniert, aber die meisten kaufen online und können nichts testen. DartFit gibt dir deshalb einen gut begründeten Ausgangspunkt:',
          ],
          list: [
            'Hand messen: Leg deine Hand neben eine Bankkarte, und dein Handy erkennt 21 Punkte auf deiner Hand. Die Karte (85,6 × 53,98 mm) ist das Lineal. Das Foto verlässt dein Handy nie.',
            'Fünf Fragen beantworten: deine Körpergröße, wo du den Dart hältst, mit wie vielen Fingern, wie er fliegt und wie viel Grip du magst.',
            'Deinen idealen Dart sehen: Gewicht, Länge, Dicke, Form und Balance, maßstabsgetreu gezeichnet.',
            'Echte Darts vergleichen: Jeder Dart im Katalog bekommt einen Match-Wert (Passform, Stil und Gesamt), mit dem besten Treffer in Budget, Standard und Premium.',
          ],
        },
        {
          h2: 'Wo du den Dart hältst, bestimmt die Form',
          p: [
            'Wer den Dart vorne hält, mag das Gewicht meist nach vorne: einen Torpedo oder einen frontlastigen Barrel. In der Mitte halten passt zu einem geraden Barrel. Hinten halten passt zu einem konischen Barrel mit dem Gewicht weiter hinten. Deine Hand verschiebt das weiter: kurze Finger im Verhältnis zur Handfläche und ein kompakter Griff tendieren zu Bomb oder Torpedo, lange Finger, die sich über den Barrel verteilen, zu gerade.',
          ],
          table: {
            caption: 'Barrelformen im DartFit-Katalog ({darts} Steeldarts)',
            head: ['Form', 'Wo das Gewicht sitzt', 'Passt zu'],
            rows: [
              [
                'Gerade ({straightPct} der Darts)',
                'Gleichmäßig über den Barrel',
                'Griff in der Mitte, lange Finger',
              ],
              ['Torpedo', 'Vorne, nach hinten schmaler', 'Griff vorne'],
              ['Bomb', 'Ein dicker Punkt in der Mitte', 'Kompakter Griff, kurze Finger'],
              ['Konisch', 'Vorne, nach hinten dünner', 'Griff hinten'],
              ['Scalloped', 'Gerade mit Taille für die Finger', 'Spieler, die eine feste Stelle wollen'],
            ],
          },
        },
        {
          h2: 'Welche Darts sind am besten für Anfänger?',
          p: [
            'Fang in der Mitte an: etwa 22 bis 24 Gramm, ein gerader Barrel um 50 mm und ein mittlerer Grip, aus 90% Wolfram (Tungsten). Das verzeiht viel, während du deinen Griff findest, und die meisten Darts sind darauf ausgelegt ({w90Pct} unseres Katalogs sind 90% Wolfram). Weißt du einmal, wo du den Dart hältst und wie er fliegt, führt dich ein Fitting zu etwas Persönlicherem.',
          ],
        },
      ],
      faq: [
        [
          'Welcher Dart passt zu mir?',
          'Der Dart, dessen Gewicht, Länge, Dicke, Form und Grip zu deiner Hand und deinem Griff passen. DartFit scannt deine Hand mit dem Handy, stellt fünf Fragen und sortiert {darts} echte Darts danach, wie gut sie zu dir passen.',
        ],
        [
          'Wie finde ich Darts, die zu meiner Hand passen?',
          'Scanne deine Hand mit DartFit und beantworte fünf Fragen zu Griff und Wurf. Du bekommst deinen idealen Dart und die echten Dartpfeile, die am besten dazu passen, in jeder Preisklasse.',
        ],
        [
          'Welche Dartpfeile soll ich kaufen?',
          'Kauf Darts, die zu deiner Hand und deinem Griff passen, nicht den Dart deines Lieblingsprofis. Wenn du unsicher bist, fang mit 22 bis 24 Gramm, einem geraden Barrel und 90% Wolfram an.',
        ],
        [
          'Spielt die Größe meiner Hand eine Rolle?',
          'Ja, vor allem für Länge und Dicke: längere Finger wollen einen längeren Barrel, eine breitere Hand oft einen etwas dickeren. Auf das Gewicht hat die Handgröße weniger Einfluss.',
        ],
        [
          'Ist DartFit kostenlos?',
          'Ja. Das Fitting ist kostenlos. Kaufst du über einen Shop-Link, bekommen wir eventuell eine Provision; das ändert nie die Rangfolge.',
        ],
        [
          'Was passiert mit dem Foto meiner Hand?',
          'Nichts verlässt dein Handy. Die Hand wird auf deinem Gerät erkannt, und nur die Maße in Millimetern werden verwendet.',
        ],
      ],
    },
    {
      key: 'algorithm',
      slug: 'wie-dartfit-funktioniert',
      title: 'Wie DartFit funktioniert: der Dart-Fitting-Algorithmus',
      description:
        'Wie DartFit aus einem Scan deiner Hand deinen idealen Dart macht: Handmessung, Unsicherheit, Barrel-Physik und Match-Werte.',
      h1: 'Wie der DartFit-Algorithmus deinen Dart wählt',
      answer:
        'DartFit misst deine Hand mit der Handykamera, mit einer Bankkarte als Lineal, und verbindet diese Maße mit deinen Antworten zu einer Schätzung von Gewicht, Länge und Dicke, die zu dir passen, jeweils mit einer Unsicherheit. Ein physikalisches Modell eines echten Barrels (Dichte von Wolfram, Bohrungen, Form) sorgt dafür, dass dein idealer Dart auch gebaut werden kann. Danach bekommt jeder Dart im Katalog einen Match-Wert im Vergleich zu diesem Ideal.',
      sections: [
        {
          h2: 'Schritt 1: deine Hand messen',
          p: [
            'Dein Handy erkennt 21 Punkte auf deiner Hand (MediaPipe, direkt auf dem Gerät). Eine Bankkarte misst immer 85,6 × 53,98 mm (ISO/IEC 7810 ID-1) und dient deshalb als Lineal im Foto. DartFit nimmt den Median vieler Bilder und verwirft Ausreißer. Das Bild verlässt dein Handy nie; nur die Maße in Millimetern werden verwendet.',
            'Keine Karte zur Hand? Du kannst auch ohne scannen; DartFit behält dann nur die Proportionen deiner Hand, schätzt die Größe aus deiner Körpergröße und sagt dir, dass es ungenauer ist.',
          ],
        },
        {
          h2: 'Schritt 2: von Antworten zu Maßen',
          p: [
            'Jeder Hinweis ist eine Schätzung mit einer Unsicherheit: deine Handgröße, wo du den Dart hältst, mit wie vielen Fingern, wie er fliegt und wie viel Grip du magst. DartFit verbindet sie, gewichtet danach, wie sicher sie sind. Der Ausgangspunkt für Steeldarts sind 22 Gramm; deine Hand und dein Wurf verschieben ihn von dort.',
          ],
          list: [
            'Die Länge folgt deinen Fingern: etwa 44 mm mit zwei Fingern am Barrel, 48 mm mit drei und 52 mm mit vier, angepasst an deine Fingerlänge und wo du hältst.',
            'Die Dicke folgt deiner Hand: um 6,8 mm, etwas dicker für breite Hände.',
            'Ohne Scan schätzen wir deine Hand aus deiner Körpergröße (eine Hand ist im Schnitt etwa 10,75% der Körpergröße).',
          ],
        },
        {
          h2: 'Schritt 3: Physik, damit dein idealer Dart existieren kann',
          p: [
            'Gewicht, Länge und Dicke hängen zusammen: Ein Barrel ist Metall mit einer Dichte. DartFit rechnet einen Barrel mit der Dichte von Wolframlegierungen (ASTM B777), den Bohrungen für Spitze und Gewinde und dem Profil. Kalibriert an 34 geraden Barrels sagt es deren angegebenes Gewicht auf etwa 7% genau voraus. Lässt sich dein Wunsch nicht in 90% Wolfram bauen, versucht es 95%; Darts, deren angegebenes Gewicht nicht zu den Maßen passt, werden erst nach einer Prüfung empfohlen.',
          ],
        },
        {
          h2: 'Schritt 4: dein idealer Barrel und seine Form',
          p: [
            'DartFit sucht das Profil (wie stark Vorder- und Rückseite konisch zulaufen), das genau dein Gewicht trifft und den Schwerpunkt dorthin legt, wo dein Griff ihn will, mit einer Tendenz zur Form, die dein Griff und deine Hand nahelegen: Torpedo bei einem Griff vorne, gerade in der Mitte, konisch hinten, Bomb bei einem kompakten Griff mit kurzen Fingern.',
          ],
        },
        {
          h2: 'Schritt 5: der Match-Wert',
          p: [
            'Jeder echte Dart bekommt pro Maß einen Abstand zu deinem Ideal, in Standardabweichungen und gewichtet danach, wie stark du den Unterschied spüren würdest. Daraus werden drei Zahlen: Passform (Gewicht, Länge, Dicke), Stil (Barreltyp, Grip, Balance) und gesamt. Im Ergebnis steht der beste Gesamtwert je Preisklasse: Budget (bis 50 €), Standard (bis 80 €) und Premium.',
          ],
        },
        {
          h2: 'Was DartFit nicht behauptet',
          p: [
            'Es gibt keine Studie, die Handgröße in das perfekte Dartgewicht übersetzt. DartFit gibt dir einen begründeten Ausgangspunkt und eine kurze Liste zum Ausprobieren, mit den Gründen. Jede Faustregel im Modell steht mit ihrer Quelle auf der Methodenseite in der App, und wir passen sie mit dem an, was Spieler uns nach dem Kauf erzählen.',
          ],
        },
      ],
      faq: [
        [
          'Wie genau ist DartFit?',
          'Die Bankkarte macht aus dem Foto echte Millimeter, und DartFit nimmt den Median vieler Bilder; wir prüfen das gegen Hände, die mit dem Maßband gemessen wurden. Die Barrel-Physik sagt angegebene Gewichte auf etwa 7% genau voraus. Der Schritt von der Hand zum perfekten Gewicht ist eine begründete Schätzung, kein Gesetz; deshalb bekommst du eine kurze Liste.',
        ],
        [
          'Warum eine Bankkarte?',
          'Jede Bankkarte ist gleich groß (85,6 × 53,98 mm), damit kann ein Handyfoto in echten Millimetern messen.',
        ],
        [
          'Welche Darts sind im Katalog?',
          '{darts} Steeldarts ({models} Modelle) von {brands} Marken, darunter Target, Winmau, Red Dragon, Unicorn, Harrows und Bulls.',
        ],
        [
          'Speichert DartFit mein Foto?',
          'Nein. Die Hand wird auf deinem Handy erkannt, und nur die Maße werden verwendet.',
        ],
      ],
    },
    {
      key: 'why',
      slug: 'warum-der-richtige-dart',
      title: 'Warum ein passender Dart besser fliegt',
      description:
        'Warum Darts, die zu deiner Hand passen, helfen: ein wiederholbarer Griff, ein sauberer Abwurf und weniger Ermüdung. Was ein unpassender Dart bewirkt.',
      h1: 'Warum du einen Dart willst, der zu dir passt',
      answer:
        'Mit einem Dart, der zu deiner Hand passt, greifst du ihn bei jedem Wurf gleich, und darauf baut konstantes Darten auf. Ist der Barrel zu kurz, drängen sich deine Finger; zu lang, und sie rutschen auf den Schaft. Zu schwer ermüdet den Arm, zu leicht macht jeden kleinen Fehler sichtbar. Ein passender Dart nimmt diese Variablen weg, damit dein Training in den Wurf geht und nicht in den Kampf mit dem Dart.',
      sections: [
        {
          h2: 'Was macht ein unpassender Dart?',
          list: [
            'Zu kurz für deinen Griff: deine Finger berühren Schaft oder Spitze, und der Griff verschiebt sich von Wurf zu Wurf.',
            'Zu lang: das Gewicht sitzt weg von deinen Fingern, und der Dart wackelt aus der Hand.',
            'Zu schwer: du drückst statt zu werfen, und dein Arm ermüdet an einem langen Abend.',
            'Zu leicht: jede kleine Änderung beim Abwurf siehst du auf dem Board.',
            'Grip zu glatt oder zu scharf: der Dart rutscht, oder er bleibt beim Loslassen an den Fingern hängen.',
          ],
        },
        {
          h2: 'Warum Konstanz beim Griff beginnt',
          p: [
            'Darts heißt, eine Bewegung immer wieder zu wiederholen. Das gelingt nur, wenn du ohne hinzusehen jedes Mal denselben Griff findest. Ein Barrel, dessen Länge zu deinen Fingern passt und dessen Form das Gewicht unter deine Finger legt, gibt dir diese feste Stelle.',
          ],
        },
        {
          h2: 'Werde ich mit einem besseren Dart besser?',
          p: [
            'Nicht von allein. Ein passender Dart fügt kein Talent hinzu; er nimmt Widerstand weg. Spieler merken es oft als Dart, der sofort "gut liegt", wodurch Training mehr bringt. Wirfst du seit Jahren dieselben Darts und fühlen sie sich gut an, behalte sie.',
          ],
        },
        {
          h2: 'Woran erkenne ich, ob meine Darts passen?',
          list: [
            'Du findest deinen Griff, ohne hinzusehen.',
            'Deine Finger liegen am Barrel, nicht am Schaft oder an der Spitze.',
            'Der Dart verlässt deine Hand sauber, ohne hängen zu bleiben.',
            'Dein Arm ist nach einem langen Abend nicht müde.',
          ],
          after: [
            'Stimmt einer dieser Punkte nicht, lohnt sich ein Fitting von etwa einer Minute. DartFit vergleicht deine Hand und deinen Griff mit {darts} echten Darts.',
          ],
        },
      ],
      faq: [
        [
          'Warum ist das Gewicht eines Darts wichtig?',
          'Das Gewicht bestimmt, wie viel Kraft der Wurf kostet und wie stabil der Dart fliegt. Zu schwer ermüdet, zu leicht macht kleine Fehler sichtbar.',
        ],
        [
          'Werfen Profis gefittete Darts?',
          'Profis werfen meist einen Signature-Dart, der um ihren eigenen Griff gebaut ist. DartFit zeigt, welcher Profi denselben Typ Dart wirft wie du.',
        ],
        [
          'Wie oft sollte ich die Darts wechseln?',
          'Nur wenn etwas nicht passt: der Griff verschiebt sich, der Dart rutscht oder der Arm ermüdet. Häufiges Wechseln erschwert einen wiederholbaren Wurf.',
        ],
      ],
    },
    {
      key: 'weight',
      slug: 'welches-dartgewicht',
      title: 'Welches Dartgewicht ist richtig? Ratgeber für Steeldarts',
      description:
        'Welches Dartgewicht? Die meisten Steeldarts wiegen 20 bis 26 Gramm. Wie Wurf, Griff und Hand das richtige Gewicht bestimmen, mit Daten von {darts} Darts.',
      h1: 'Welches Dartgewicht ist das richtige für mich?',
      answer:
        'Fang bei Steeldarts mit 22 bis 24 Gramm an: {share2224} der {darts} Darts im DartFit-Katalog liegen in diesem Bereich, der Median liegt bei {medW} Gramm. Ein flacher, schneller Wurf passt oft zu einem etwas schwereren Dart, ein Wurf im Bogen zu einem etwas leichteren. Dein aktueller Dart ist der beste Hinweis: Fühlt er sich zu leicht oder zu schwer an, geh etwa 2 Gramm weiter.',
      sections: [
        {
          h2: 'Wie schwer sind die meisten Darts?',
          table: {
            caption: 'Gewichte im DartFit-Katalog ({darts} Steeldarts)',
            head: ['', 'Gewicht'],
            rows: [
              ['Leichtester', '{minW} g'],
              ['Ein Viertel der Darts bis', '{q25W} g'],
              ['Median', '{medW} g'],
              ['Drei Viertel bis', '{q75W} g'],
              ['Schwerster', '{maxW} g'],
            ],
          },
        },
        {
          h2: 'Was bestimmt das richtige Gewicht für dich?',
          list: [
            'Wie der Dart fliegt: ein flacher, direkter Wurf passt oft zu etwas mehr Gewicht, ein hoher Bogen zu etwas weniger.',
            'Deine Hand: größere Hände vertragen oft etwas mehr Gewicht; der Effekt ist klein.',
            'Dein aktueller Dart: fühlt er sich zu leicht oder zu schwer an, sollte der nächste etwa 2 Gramm schwerer oder leichter sein.',
            'Ermüdung: wird dein Arm an langen Abenden müde, nimm einen leichteren.',
          ],
        },
        {
          h2: 'Schwere oder leichte Darts: was ist besser?',
          p: [
            'Keins von beiden. Schwerere Darts fliegen stabiler und verzeihen kleine Fehler, kosten aber mehr Kraft. Leichtere Darts verlangen einen präziseren Abwurf. Das richtige Gewicht ist das, das du den ganzen Abend gleich werfen kannst.',
          ],
        },
        {
          h2: 'Warum der Wolframanteil wichtig ist',
          p: [
            'Wolfram (Tungsten) ist sehr dicht, also bedeutet mehr Wolfram einen schlankeren Barrel bei gleichem Gewicht. 90% Wolfram ist der Standard ({w90Pct} unseres Katalogs); mit 95% bleibt auch ein schwerer Dart schlank. Messingdarts sind günstiger, aber bei gleichem Gewicht viel dicker.',
          ],
        },
      ],
      faq: [
        [
          'Welches Dartgewicht ist gut für Anfänger?',
          'Etwa 22 bis 24 Gramm bei Steeldarts. Das ist die Mitte des Marktes und verzeiht viel, während du deinen Griff findest.',
        ],
        [
          'Sind 18-Gramm-Darts zu leicht?',
          'Nicht, wenn sie zu deinem Wurf passen. Leichte Darts passen zu einem schnellen, präzisen Abwurf; die meisten Spieler fangen schwerer an.',
        ],
        [
          'Wie schwer darf ein Steeldart höchstens sein?',
          'Nach den Regeln der meisten Turniere darf ein Steeldart bis zu 50 Gramm wiegen, aber fast alle Darts im Handel wiegen 18 bis 30 Gramm.',
        ],
      ],
    },
    {
      key: 'gift',
      slug: 'darts-als-geschenk',
      title: 'Darts verschenken: Darts, die wirklich in der Hand liegen',
      description:
        'In einer Minute weißt du, welche Darts deinem Vater, deiner Freundin oder deinem Kumpel in der Hand liegen. Die Person muss nicht dabei sein.',
      h1: 'Darts verschenken',
      answer:
        'In einer Minute weißt du, welche Darts ihm oder ihr in der Hand liegen, ausgewählt aus {darts} echten Sets. Die Person, für die du kaufst, brauchst du dafür nicht. Du siehst den am besten passenden Dart in drei Preisklassen und kannst ihn gleich bestellen.',
      faqSections: true,
      sections: [
        {
          h2: 'Wie finde ich Darts, die zu jemand anderem passen?',
          p: [
            'Ein Dart passt, wenn Gewicht, Länge, Dicke und Barrelform zur Hand und zum Wurf der Person passen. Das musst du nicht selbst herausfinden. DartFit schätzt die Handgröße aus Körpergröße und Handtyp, zeichnet den idealen Dart und vergleicht ihn mit {darts} echten Sets. Am Ende siehst du den besten Treffer in drei Preisklassen.',
            'Weißt du, wo die Person den Dart hält und wie er fliegt, wird die Empfehlung genauer. Weißt du es nicht, wähle "Weiß nicht"; DartFit nimmt dann die häufigste Antwort und wählt einen sicheren Mittelweg.',
          ],
        },
        {
          h2: 'Welches Dartgewicht sollte ich verschenken?',
          p: [
            'Wenn du nichts weißt, ist ein Set mit {q25W} bis {q75W} Gramm eine sichere Wahl, denn dort liegt die mittlere Hälfte der {darts} Darts in unserem Katalog. Schwerere Darts verzeihen einen unruhigen Wurf, machen den Arm aber müde. Wirft die Person schon eigene Darts, schau heimlich auf das Gewicht auf der Packung.',
          ],
        },
        {
          h2: 'Kann ich Darts verschenken, ohne die Hand zu scannen?',
          p: [
            'Ja, und genau dafür sind diese Fragen gemacht. Wer Darts für den Vater oder die Freundin kauft, kann deren Hand nicht scannen, weiß aber ungefähr, wie groß die Person ist. Aus Körpergröße und Handtyp schätzt DartFit, wie groß die Hand ist. Einen Scan oder eine Karte brauchst du dafür also nicht.',
          ],
        },
        {
          h2: 'Welche Darts für Anfänger sind ein gutes Geschenk?',
          p: [
            'Ein gutes erstes Geschenk ist ein Set aus 80 oder 90% Wolfram mit etwa 22 bis 24 Gramm und einem geraden Barrel. Es verzeiht einen Griff, der noch nicht sitzt. Rechne mit etwa 30 bis 60 €, und leg ein paar Ersatz-Flights und -Schäfte dazu, denn die gehen am Anfang schnell kaputt.',
          ],
        },
        {
          h2: 'Steeldarts oder Softdarts verschenken?',
          p: [
            'Das ist die eine Frage, bei der dir keine Handmessung hilft: Spielt die Person am E-Dart-Automaten oder an einer Sisalscheibe? Für den Automaten in der Kneipe oder zu Hause braucht sie Softdarts mit Kunststoffspitze, meist 16 bis 20 Gramm. Für die Sisalscheibe braucht sie Steeldarts. DartFit sucht nur Steeldarts aus.',
            'Wenn du es nicht weißt, schau dir die Scheibe an. Hat sie viele kleine Löcher und zählt die Punkte selbst, ist es ein E-Dart-Automat. Besteht sie aus gepressten Fasern, ist es eine Sisalscheibe.',
          ],
        },
        {
          h2: 'Wie misst man die Handgröße für Darts?',
          p: [
            'DartFit misst eine Hand mit der Kamera deines Handys. Liegt eine Karte im Scheckkartenformat daneben, etwa der Personalausweis, eine Kundenkarte oder die EC-Karte, wird das Maß exakt, denn diese Karten sind alle gleich groß. Für ein Geschenk schätzen wir die Größe aus der Körpergröße, weil die Hand meist nicht da ist.',
            'Mit einem Lineal misst du die Handlänge von der Falte am Handgelenk bis zur Spitze des Mittelfingers.',
          ],
        },
        {
          h2: 'Kann ich Darts umtauschen, wenn sie nicht passen?',
          p: [
            'Meistens ja. Kaufst du online bei einem Shop in der EU, kannst du die Darts innerhalb von 14 Tagen nach Erhalt ohne Angabe von Gründen zurückschicken. Anschauen darfst du sie, aber wenn schon damit geworfen wurde, kann der Shop Wertersatz verlangen. Rund um die Feiertage geben viele Shops mehr Zeit, also schau in ihre Bedingungen.',
            'Im Laden vor Ort ist ein Umtausch Kulanz und kein Recht. Frag also beim Kauf nach, und heb den Kassenbon auf.',
          ],
        },
      ],
      faq: [
        [
          'Und wenn ich nicht weiß, wie die Person wirft?',
          'Dann wähle "Weiß nicht". DartFit nimmt die häufigste Antwort und zeigt eine sichere Wahl in der Mitte.',
        ],
        [
          'Welche Preisklasse ist ein gutes Geschenk?',
          'Für die meisten Geschenke ist Standard (bis 80 €) die beste Wahl: 90% Wolfram, schlank und langlebig. DartFit zeigt auch den besten Budget-Dart (bis 50 €) und den besten Premium-Dart.',
        ],
      ],
    },
  ],
};
