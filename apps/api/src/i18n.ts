export type Lang = 'nl' | 'en' | 'de';

const strings: Record<Lang, Record<string, string>> = {
  nl: {
    'login.subject': 'Je inloglink voor DartFit',
    'login.body':
      'Tik op deze link om in te loggen. Hij werkt twintig minuten:\n{url}\n\nHeb je hier niet om gevraagd? Dan hoef je niets te doen.',
    'save.subject': 'Bevestig je e-mail en bewaar je fit',
    'save.body':
      'Je fit is bewaard. Tik nog even op deze link, dan weten we dat dit jouw adres is en staat je fit voortaan in je account:\n{url}\n\nDe link werkt vierentwintig uur. Heb je hier niet om gevraagd? Dan hoef je niets te doen en hoor je verder niets van ons.',
    'confirm.subject': 'Bevestig je e-mail en bewaar je DartFit-account',
    'confirm.body':
      'Je dart-alerts staan aan, dus je hoort het van ons als er een dart uitkomt die nog beter bij je hand past. Wil je ook dat je fit bewaard blijft, tik dan op deze link:\n{url}\n\nDe link werkt vierentwintig uur. Heb je hier niet om gevraagd? Dan hoef je niets te doen, en onder elke mail over een nieuwe dart kun je je afmelden.',
    'alert.subject': 'Er is een dart die nog beter bij je past: {name}',
    'alert.body':
      'Er is een nieuwe dart, de {name}, en die past nog beter bij je hand dan de dart die bovenaan stond.\n\nJe kunt hem hier bekijken, naast je andere darts:\n{url}',
    'feedback.subject': 'Welke dart heb je gekozen?',
    'feedback.body':
      'Twee weken geleden zocht je darts bij ons. Heb je er een gekocht, en ligt hij lekker? Als je ons dat laat weten, kunnen we de volgende beter helpen:\n{url}',
    'quality.excellent': 'uitstekend',
    'quality.good': 'goed',
    'quality.fair': 'redelijk',
    'quality.poor': 'matig',
    'unsub.done': 'Je bent afgemeld en krijgt deze mails niet meer.',
  },
  en: {
    'login.subject': 'Your DartFit sign-in link',
    'login.body':
      'Tap this link to sign in. It works for twenty minutes:\n{url}\n\nIf you didn’t ask for this, you don’t need to do anything.',
    'save.subject': 'Confirm your email and keep your fit',
    'save.body':
      'Your fit is saved. Just tap this link so we know this is your address, and from then on your fit will be in your account:\n{url}\n\nThe link works for twenty-four hours. If you didn’t ask for this, you don’t need to do anything and you won’t hear from us again.',
    'confirm.subject': 'Confirm your email and keep your DartFit account',
    'confirm.body':
      'Your dart alerts are on, so you’ll hear from us when a dart comes out that suits your hand even better. If you’d like us to keep your fit as well, tap this link:\n{url}\n\nThe link works for twenty-four hours. If you didn’t ask for this, you don’t need to do anything, and you can unsubscribe at the bottom of every email about a new dart.',
    'alert.subject': 'A dart that fits you even better: {name}',
    'alert.body':
      'There’s a new dart, the {name}, and it suits your hand even better than the one at the top of your list.\n\nYou can have a look at it here, next to your other darts:\n{url}',
    'feedback.subject': 'Which dart did you pick?',
    'feedback.body':
      'Two weeks ago you were looking for darts with us. Did you buy one, and does it feel good? If you let us know, we can help the next person better:\n{url}',
    'quality.excellent': 'excellent',
    'quality.good': 'good',
    'quality.fair': 'fair',
    'quality.poor': 'weak',
    'unsub.done': 'You’re unsubscribed and won’t get these emails any more.',
  },
  de: {
    'login.subject': 'Dein Anmeldelink für DartFit',
    'login.body':
      'Tipp auf diesen Link, um dich anzumelden. Er funktioniert zwanzig Minuten lang:\n{url}\n\nDu hast das nicht angefordert? Dann musst du nichts tun.',
    'save.subject': 'Bestätige deine E-Mail-Adresse und behalte deinen Fit',
    'save.body':
      'Dein Fit ist gespeichert. Tipp noch kurz auf diesen Link, dann wissen wir, dass das deine Adresse ist, und dein Fit liegt ab jetzt in deinem Konto:\n{url}\n\nDer Link funktioniert vierundzwanzig Stunden. Du hast das nicht angefordert? Dann musst du nichts tun und hörst auch nichts mehr von uns.',
    'confirm.subject': 'Bestätige deine E-Mail-Adresse und behalte dein DartFit-Konto',
    'confirm.body':
      'Deine Dart-Benachrichtigungen sind an, du hörst also von uns, wenn ein Dart herauskommt, der noch besser zu deiner Hand passt. Sollen wir auch deinen Fit aufbewahren, dann tipp auf diesen Link:\n{url}\n\nDer Link funktioniert vierundzwanzig Stunden. Du hast das nicht angefordert? Dann musst du nichts tun, und unter jeder E-Mail zu einem neuen Dart kannst du dich abmelden.',
    'alert.subject': 'Ein Dart, der noch besser zu dir passt: {name}',
    'alert.body':
      'Es gibt einen neuen Dart, den {name}, und er passt noch besser zu deiner Hand als der, der bisher ganz oben stand.\n\nHier kannst du ihn dir neben deinen anderen Darts anschauen:\n{url}',
    'feedback.subject': 'Welchen Dart hast du genommen?',
    'feedback.body':
      'Vor zwei Wochen hast du bei uns nach Darts gesucht. Hast du einen gekauft, und liegt er gut in der Hand? Wenn du uns das verrätst, können wir dem Nächsten besser helfen:\n{url}',
    'quality.excellent': 'hervorragend',
    'quality.good': 'gut',
    'quality.fair': 'ordentlich',
    'quality.poor': 'mäßig',
    'unsub.done': 'Du bist abgemeldet und bekommst diese E-Mails nicht mehr.',
  },
};

export function t(lang: Lang, key: string, vars: Record<string, string | number> = {}): string {
  const s = strings[lang]?.[key] ?? strings.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}
