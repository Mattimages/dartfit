/**
 * How DartFit works, for whoever is curious: what happens between your hand and your dart, and what we
 * don't know. Told, not specified (owner, 22 Dec): the model's numbers and where they come from are in
 * `packages/engine/src/config.ts`, not on the site. The photo credits have to be here; they are folded.
 */
import { h } from '../h';
import { getLang } from '../i18n';
import { pros } from '../api';
import { photoCredits } from '../draw/pro-photo';

const COPY = {
  nl: {
    title: 'Hoe het werkt',
    lead: 'Je houdt je hand voor de camera en een minuut later weet je welke darts erin passen. Dit is wat er in die minuut gebeurt.',
    sections: [
      [
        'We kijken naar je hand',
        'Je telefoon herkent je vingers en je handpalm en ziet hoe die zich tot elkaar verhouden. Hoe groot je hand is, schatten we uit je lengte. Leg je er een pasje naast, dan weten we het precies, want elk pasje is even groot. De foto blijft op je telefoon.',
      ],
      [
        'We luisteren naar hoe je gooit',
        'Houd je je dart voorin vast, dan wil je het gewicht daar ook hebben. Gooi je met vier vingers, dan heb je meer ruimte nodig. Zo maakt elk antwoord je dart een beetje meer van jou. Weet je ergens het antwoord niet op, dan gaan we uit van wat de meeste mensen doen.',
      ],
      [
        'We tekenen jouw ideale dart',
        'We rekenen ook meteen na of zo’n dart echt gemaakt kan worden. Een zware dart die zo dun is als een rietje klinkt mooi, maar bestaat niet. Kan het niet, dan schuiven we een klein stukje op tot het wel kan.',
      ],
      [
        'We zoeken de darts die erop lijken',
        'We leggen alle darts die we kennen naast die tekening en laten je de beste zien, voor elk budget eentje. Hoe hoger het percentage, hoe meer hij op jouw ideale dart lijkt. Of wij iets aan een dart verdienen, speelt daarbij geen rol.',
      ],
      [
        'En wat we niet weten',
        'Er is nooit onderzocht welke dart precies bij welke hand hoort. Ons advies is dus een goed onderbouwde gok, geen wet. We leren bij van elke hand die we meten, en jij merkt het vanzelf als je ermee gooit.',
      ],
    ],
    photos: 'Wie heeft de foto’s van de profs gemaakt?',
    photosLead:
      'De foto’s komen van Wikimedia Commons. We gebruiken ze met een Creative Commons-licentie en hebben ze bijgesneden. Tik op de naam van de fotograaf voor het origineel.',
  },
  en: {
    title: 'How it works',
    lead: 'You hold your hand up to the camera, and a minute later you know which darts suit it. This is what happens in that minute.',
    sections: [
      [
        'We look at your hand',
        'Your phone recognises your fingers and your palm and sees how they compare. We estimate how big your hand is from your height. If you put a card next to it we know exactly, because every card is the same size. The photo stays on your phone.',
      ],
      [
        'We listen to how you throw',
        'If you hold your dart near the front, that’s where you want the weight to be. If you throw with four fingers, you need more room. With every answer the dart becomes a little more yours. And if you don’t know the answer to something, we go by what most people do.',
      ],
      [
        'We draw your ideal dart',
        'We also check straight away that a dart like that can really be made. A heavy dart as thin as a straw sounds lovely, but it doesn’t exist. If it can’t be done, we shift things a little until it can.',
      ],
      [
        'We look for the darts that are most like it',
        'We put every dart we know next to that drawing and show you the best ones, one for each budget. The higher the percentage, the more it’s like your ideal dart. Whether we earn anything from a dart makes no difference.',
      ],
      [
        'And what we don’t know',
        'Nobody has ever studied which dart belongs to which hand. So our advice is a well-founded guess, not a law. We learn from every hand we measure, and you’ll notice for yourself once you throw them.',
      ],
    ],
    photos: 'Who took the photos of the pros?',
    photosLead:
      'The photos come from Wikimedia Commons. We use them under a Creative Commons licence and have cropped them. Tap the photographer’s name for the original.',
  },
  de: {
    title: 'So funktioniert es',
    lead: 'Du hältst deine Hand vor die Kamera, und eine Minute später weißt du, welche Darts zu ihr passen. Das passiert in dieser Minute.',
    sections: [
      [
        'Wir schauen uns deine Hand an',
        'Dein Handy erkennt deine Finger und deine Handfläche und sieht, wie sie sich zueinander verhalten. Wie groß deine Hand ist, schätzen wir aus deiner Körpergröße. Legst du eine Karte daneben, wissen wir es genau, denn jede Karte ist gleich groß. Das Foto bleibt auf deinem Handy.',
      ],
      [
        'Wir hören zu, wie du wirfst',
        'Hältst du deinen Dart vorne, willst du dort auch das Gewicht haben. Wirfst du mit vier Fingern, brauchst du mehr Platz. So wird der Dart mit jeder Antwort ein bisschen mehr deiner. Und wenn du irgendwo keine Antwort weißt, gehen wir davon aus, was die meisten machen.',
      ],
      [
        'Wir zeichnen deinen idealen Dart',
        'Wir rechnen auch gleich nach, ob man so einen Dart wirklich bauen kann. Ein schwerer Dart, der so dünn ist wie ein Strohhalm, klingt schön, aber es gibt ihn nicht. Geht es nicht, verschieben wir alles ein kleines Stück, bis es geht.',
      ],
      [
        'Wir suchen die Darts, die ihm ähnlich sind',
        'Wir legen alle Darts, die wir kennen, neben diese Zeichnung und zeigen dir die besten, einen für jedes Budget. Je höher die Prozentzahl, desto ähnlicher ist er deinem idealen Dart. Ob wir an einem Dart etwas verdienen, spielt dabei keine Rolle.',
      ],
      [
        'Und was wir nicht wissen',
        'Niemand hat je untersucht, welcher Dart genau zu welcher Hand gehört. Unser Rat ist also eine gut begründete Vermutung und kein Gesetz. Wir lernen aus jeder Hand, die wir messen, und du merkst es von selbst, wenn du damit wirfst.',
      ],
    ],
    photos: 'Wer hat die Fotos der Profis gemacht?',
    photosLead:
      'Die Fotos stammen von Wikimedia Commons. Wir nutzen sie unter einer Creative-Commons-Lizenz und haben sie zugeschnitten. Tipp auf den Namen des Fotografen, dann siehst du das Original.',
  },
} as const;

export function methodView(root: HTMLElement) {
  const c = COPY[getLang()];
  root.append(
    h(
      'section',
      { class: 'stack' },
      h('h1', null, c.title),
      h('p', { class: 'lead' }, c.lead),
      ...c.sections.flatMap(([title, body]) => [h('h2', { class: 'h-sub' }, title), h('p', null, body)]),
    ),
    h(
      'details',
      { class: 'more', id: 'photos' },
      h('summary', null, c.photos),
      h('div', null, h('p', { class: 'small' }, c.photosLead), photoCredits(pros())),
    ),
  );
}
