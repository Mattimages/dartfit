import type { Site } from './types';

export const en: Site = {
  lang: 'en',
  locale: 'en_GB',
  hub: {
    slug: '',
    title: 'Choosing darts: guides from DartFit',
    description:
      'Which darts are right for you? Guides on dart weight, barrel shape, grip and how DartFit matches darts to your hand, plus buying darts as a gift.',
    h1: 'Guides to choosing darts',
    intro:
      'Short, honest guides to finding darts that fit you: what weight to pick, which barrel shape suits your grip, and how DartFit scans your hand to match you to {darts} real darts.',
  },
  ui: {
    cta: 'Find my dart',
    ctaSub: 'In about a minute you know which darts sit best in your hand.',
    ctaGift: 'Buying for someone else?',
    related: 'More guides',
    faq: 'Frequently asked questions',
    updated: 'Last updated',
    home: 'DartFit',
    guides: 'Guides',
    disclosure: 'Shop links may earn us a commission. It never changes the ranking.',
    langName: 'English',
    skip: 'Skip to content',
    welcome: {
      kicker: 'Finally, a good use of AI',
      title: 'Welcome to Find Your Darts',
      sub: 'Our hand model tells you which dart fits your hand best, mathematically.',
      cta: 'Measure my hand',
    },
  },
  pages: [
    {
      key: 'guide',
      slug: 'which-darts-are-right-for-me',
      title: 'How to pick darts that actually feel good in your hand',
      description:
        'You don’t need to copy whoever won on the telly last night. Here’s a friendly guide to finding the barrel weight, length and grip that suit your throw.',
      h1: 'Which darts are right for me?',
      answer:
        'The darts that suit you are the ones whose weight, length, thickness, barrel shape and grip match your hand and the way you hold and throw. A good start for steel tip is 22 to 24 g ({share2224} of the {darts} darts in our catalogue sit in that range), a barrel long enough for the fingers you grip with, and a shape that matches where you hold it. DartFit works this out for you: you scan your hand with your phone, answer five questions and get your ideal dart plus the closest real darts in three price classes.',
      sections: [
        {
          h2: 'What makes a dart fit you?',
          p: [
            'Five things decide how a dart feels in your hand. Everything else (colour, brand, the pro on the box) is taste.',
          ],
          list: [
            'Weight: how much effort the throw takes and how stable the dart flies. Steel-tip darts are usually 18 to 26 g; the middle of our catalogue is {medW} g.',
            'Length: your fingers need room. With two fingers on the barrel a shorter barrel works; with four you want a longer one. The median barrel in our catalogue is {medL} mm.',
            'Thickness (diameter): a broad hand often prefers a slightly thicker barrel, a slim hand a thinner one. Most barrels are between {q25D} and {q75D} mm.',
            'Barrel shape: straight, torpedo, bomb, tapered or scalloped. The shape puts the weight where your fingers are.',
            'Grip (knurling): smooth to rough. Rough grip helps if the dart slips; too sharp tires your fingers.',
          ],
        },
        {
          h2: 'How do I find a dart that fits my hand?',
          p: [
            'In a shop, a fitter lets you try darts until one feels right. That works, but most people buy online and cannot try. DartFit gives you a well-reasoned starting point instead:',
          ],
          list: [
            'Measure your hand: hold it up to your phone’s camera and it finds 21 points on your hand; your height sets the size. A bank card alongside (85.6 × 53.98 mm) works as a ruler and makes it more precise. The picture never leaves your phone.',
            'Answer five questions: your height, where you hold the dart, how many fingers you use, how the dart flies and how much grip you like.',
            'See your ideal dart: weight, length, thickness, shape and balance, drawn to scale.',
            'Compare real darts: every dart in the catalogue gets a match score (shape match, style match and total), with the best match in budget, standard and premium.',
          ],
        },
        {
          h2: 'Where you hold the dart decides the shape',
          p: [
            'Players who hold the dart at the front usually like the weight forward: a torpedo or a front-weighted barrel. Holding it in the middle suits a straight barrel. Holding it at the back suits a tapered barrel, which is thick at the front and leaves your fingers room at its slim rear. Your hand nudges this further: short fingers for your palm and a compact grip lean towards a bomb or torpedo; long fingers spread along the barrel lean towards straight.',
          ],
          table: {
            caption: 'Barrel shapes in the DartFit catalogue ({darts} steel-tip darts)',
            head: ['Shape', 'Where the weight sits', 'Suits'],
            rows: [
              ['Straight ({straightPct} of darts)', 'Evenly along the barrel', 'Middle grip, long fingers'],
              ['Torpedo', 'Front, tapering to the back', 'Front grip'],
              ['Bomb', 'One fat point in the middle', 'Compact grip, short fingers'],
              ['Tapered', 'Front, thinning to the back', 'Rear grip'],
              ['Scalloped', 'Straight with a waist for the fingers', 'Players who want a fixed spot'],
            ],
          },
        },
        {
          h2: 'Which darts are best for beginners?',
          p: [
            'Start in the middle: about 22 to 24 g, a straight barrel around 50 mm and a medium grip, in 90% tungsten. That is forgiving while you find your grip, and it is what most of the market is built around ({w90Pct} of our catalogue is 90% tungsten). Once you know where you hold the dart and how it flies, a fitting points you to something more personal.',
          ],
        },
      ],
      faq: [
        [
          'Which dart is right for me?',
          'The one whose weight, length, thickness, shape and grip suit your hand and grip. DartFit scans your hand with your phone, asks five questions and ranks {darts} real darts by how well they match you.',
        ],
        [
          'How do I find darts that fit my hand?',
          'Scan your hand with DartFit and answer five questions about your grip and throw. You get your ideal dart and the real darts that match it best, in each price class.',
        ],
        [
          'What darts should I buy?',
          'Buy darts that fit your hand and grip, not the dart of your favourite pro. If you are unsure, start with 22 to 24 g, a straight barrel and 90% tungsten.',
        ],
        [
          'Can I find the right dart without trying it?',
          'You can get close. A fitting from your hand size and grip gives you a short list that fits; the final choice is still how it feels when you throw.',
        ],
        [
          'Does the size of my hand matter for darts?',
          'Yes, mostly for length and thickness: longer fingers want a longer barrel, a broader hand often a slightly thicker one. Hand size has a smaller effect on weight.',
        ],
        [
          'Is DartFit free?',
          'Yes. The fitting is free. When you buy through a shop link we may earn a commission, which never changes the ranking.',
        ],
        [
          'What happens to the photo of my hand?',
          'It never leaves your phone. The hand is recognised on your device and only the measurements in millimetres are used.',
        ],
      ],
    },
    {
      key: 'algorithm',
      slug: 'how-dartfit-works',
      title: 'How DartFit measures your hand (without rocket science)',
      description:
        'Wondering how a scan of your hand helps us pick your darts? Take a peek at how we size your fingers and match {darts} real darts.',
      h1: 'How the DartFit algorithm picks your dart',
      answer:
        'DartFit measures your hand with your phone camera; your height sets the size, and a bank card laid alongside makes it exact. It combines that with your answers into an estimate of the weight, length and thickness that suit you, each with an uncertainty. A physics model of a real barrel (tungsten density, bores, shape) makes sure the ideal dart can actually be made. Every dart in the catalogue then gets a match score against that ideal.',
      sections: [
        {
          h2: 'Step 1: measuring your hand',
          p: [
            'Your phone recognises 21 points on your hand (with MediaPipe), and your height sets its size. A bank card laid alongside is always 85.6 × 53.98 mm (ISO/IEC 7810 ID-1) and makes the size exact. DartFit takes the median of many frames and drops outliers. The image never leaves your phone; only the measurements in millimetres are used.',
            'No card at hand? You can scan without one; DartFit then keeps only the proportions of your hand and estimates the size from your height, and tells you the result is less precise.',
          ],
        },
        {
          h2: 'Step 2: from answers to sizes',
          p: [
            'Every clue is an estimate with an uncertainty: your hand size, where you hold the dart, how many fingers you use, how the dart flies and how much grip you like. DartFit combines them weighted by how certain each one is. The starting point for steel tip is 22 g; your hand and throw move it from there.',
          ],
          list: [
            'Length follows your fingers: about 44 mm for two fingers on the barrel, 48 mm for three and 52 mm for four, adjusted for your finger length and where you hold it.',
            'Thickness follows your hand: around 6.8 mm, a little thicker for broad hands.',
            'Without a scan, your hand is estimated from your height (hand length is on average about 10.75% of body height).',
          ],
        },
        {
          h2: 'Step 3: physics, so the ideal dart can exist',
          p: [
            'Weight, length and thickness are tied together: a barrel is metal with a density. DartFit models a barrel from the density of tungsten alloys (ASTM B777), the bores for the point and the thread, and its profile. Calibrated on 34 straight barrels, it predicts their listed weight to within about 7%. If your wish cannot be made in 90% tungsten, it tries 95%; listings whose stated weight does not fit their size are kept out of recommendations until checked.',
          ],
        },
        {
          h2: 'Step 4: your ideal barrel and its shape',
          p: [
            'DartFit searches for the profile (how far the front and back taper) that hits your weight and puts the balance point where your grip wants it, leaning towards the shape your hold and hand suggest: torpedo for a front grip, straight for the middle, tapered for the back, bomb for a compact grip with short fingers.',
          ],
        },
        {
          h2: 'Step 5: the match score',
          p: [
            'Each real dart gets a distance to your ideal on every size, weighted by how much you would feel the difference. That becomes three numbers: shape match (weight, length, thickness), style match (barrel type, grip, balance) and the total. The result shows the best total in each price class: budget (up to €50), standard (up to €80) and premium.',
          ],
        },
        {
          h2: 'What DartFit does not claim',
          p: [
            'No study turns hand size into the perfect dart weight. DartFit gives you a reasoned starting point and a short list to try, with the reasons. Every rule of thumb in the model is listed with its source on the method page in the app, and it is tuned with what players tell us after they buy.',
          ],
        },
      ],
      faq: [
        [
          'How accurate is DartFit?',
          'The bank card turns the photo into real millimetres and DartFit takes the median of many frames; we are checking it against tape-measured hands. The barrel physics predicts listed weights to within about 7%. The step from hand to perfect weight is a reasoned estimate, not a law, which is why you get a short list.',
        ],
        [
          'Why a bank card?',
          'Every bank card has the same size (85.6 × 53.98 mm), so it lets a phone photo measure in real millimetres.',
        ],
        [
          'Which darts are in the catalogue?',
          '{darts} steel-tip darts ({models} models) from {brands} brands, including Target, Winmau, Red Dragon, Unicorn, Harrows and Bulls.',
        ],
        [
          'Does DartFit store my photo?',
          'No. The hand is recognised on your phone and only the measurements are used.',
        ],
      ],
    },
    {
      key: 'why',
      slug: 'why-dart-fit-matters',
      title: 'Why the right barrel makes darts so much easier to throw',
      description:
        'If your darts keep landing crooked, bouncing off the wire or slipping out of your fingers, the barrel shape is often the culprit rather than your aim.',
      h1: 'Why you want a dart that fits you',
      answer:
        'A dart that fits your hand lets you hold it the same way every throw, which is what consistent darts is built on. If the barrel is too short your fingers crowd it, too long and they spread onto the shaft; too heavy and your arm tires, too light and small mistakes show. A fitting dart removes those variables so practice goes into your throw, not into fighting the dart.',
      sections: [
        {
          h2: 'What does a poorly fitting dart do?',
          list: [
            'Too short for your grip: your fingers touch the shaft or the point, and the grip moves from throw to throw.',
            'Too long: the weight sits away from your fingers and the dart wobbles out of your hand.',
            'Too heavy: you push instead of throw, and your arm tires over a long session.',
            'Too light: every small change in release shows on the board.',
            'Grip too smooth or too sharp: the dart slips, or it sticks to your fingers on release.',
          ],
        },
        {
          h2: 'Why consistency comes from the grip',
          p: [
            'Darts is a game of repeating one movement. You can only repeat a throw if you can find the same grip every time without looking. A barrel whose length suits your fingers and whose shape puts the weight under them gives you that fixed spot.',
          ],
        },
        {
          h2: 'Does a better dart make me a better player?',
          p: [
            'Not on its own. A fitting dart does not add skill; it removes friction. Players often notice it as a dart that "sits right" straight away, which makes practice more productive. If you have been throwing the same darts for years and they feel right, keep them.',
          ],
        },
        {
          h2: 'How do I know if my current darts fit?',
          list: [
            'You can find your grip without looking.',
            'Your fingers sit on the barrel, not on the shaft or point.',
            'The dart leaves your hand cleanly, without sticking.',
            'Your arm is not tired after a long session.',
          ],
          after: [
            'If any of these fails, a one-minute fitting is worth it. DartFit compares your hand and grip with {darts} real darts.',
          ],
        },
      ],
      faq: [
        [
          'Why does dart weight matter?',
          'Weight changes how much effort the throw takes and how stable the dart flies. Too heavy tires you, too light makes small mistakes visible.',
        ],
        [
          'Do professionals use fitted darts?',
          'Professionals usually throw a signature dart built around their own grip. DartFit shows which pro throws the same type of dart as you.',
        ],
        [
          'How often should I change darts?',
          'Only when something does not fit: the grip moves, the dart slips or your arm tires. Changing darts often makes it harder to build a repeatable throw.',
        ],
      ],
    },
    {
      key: 'weight',
      slug: 'what-weight-darts',
      title: 'Should you throw 21 g, 23 g or 26 g darts?',
      description:
        'Most players settle happily between 22 and 24 g, yet a couple of grams either way can change your throw, so here’s how to find your own sweet spot.',
      h1: 'What weight darts should I use?',
      answer:
        'For steel tip, start between 22 and 24 g: {share2224} of the {darts} darts in the DartFit catalogue are in that range and the median is {medW} g. A flat, fast throw often suits a slightly heavier dart; an arcing throw a slightly lighter one. Your current dart is the best clue: if it feels too light or too heavy, move about 2 g.',
      sections: [
        {
          h2: 'How heavy are most darts?',
          table: {
            caption: 'Weights in the DartFit catalogue ({darts} steel-tip darts)',
            head: ['', 'Weight'],
            rows: [
              ['Lightest', '{minW} g'],
              ['Quarter of darts up to', '{q25W} g'],
              ['Median', '{medW} g'],
              ['Three quarters up to', '{q75W} g'],
              ['Heaviest', '{maxW} g'],
            ],
          },
        },
        {
          h2: 'What changes the right weight for you?',
          list: [
            'How the dart flies: a flat, direct throw tends to suit a little more weight; a high arc a little less.',
            'Your hand: larger hands often handle a little more weight; the effect is small.',
            'Your current dart: if it feels too light or too heavy, the next one should be about 2 g heavier or lighter.',
            'Fatigue: if your arm tires in long sessions, go lighter.',
          ],
        },
        {
          h2: 'Heavy or light darts: which is better?',
          p: [
            'Neither. Heavier darts fly more steadily and resist small errors, but take more effort. Lighter darts need a more precise release. The right weight is the one you can throw the same way all evening.',
          ],
        },
        {
          h2: 'Why tungsten percentage matters for weight',
          p: [
            'Tungsten is very dense, so more tungsten means a slimmer barrel at the same weight. 90% tungsten is the standard ({w90Pct} of our catalogue); 95% lets a heavy dart stay slim. Brass darts are cheaper but much thicker for the same weight.',
          ],
        },
      ],
      faq: [
        [
          'What weight dart should a beginner use?',
          'About 22 to 24 g in steel tip. It is the middle of the market and forgiving while you find your grip.',
        ],
        [
          'Are 18 g darts too light?',
          'Not if they suit your throw. Light darts suit a fast, precise release; most players start heavier.',
        ],
        [
          'What is the maximum weight of a steel-tip dart?',
          'Under WDF rules a steel-tip dart may weigh up to 50 g, and at PDC events up to 40 g, but almost all darts sold are between 18 and 30 g.',
        ],
      ],
    },
    {
      key: 'gift',
      slug: 'darts-as-a-gift',
      title: 'Darts as a gift: pick darts that sit right in their hand',
      description:
        'Know within a minute which darts sit right in your dad’s, partner’s or friend’s hand, chosen from real sets. They don’t need to be there.',
      h1: 'Buying darts for someone else',
      answer:
        'Within a minute you know which darts sit right in their hand, chosen from {darts} real sets. You don’t need the person you’re buying for. You see the best fitting dart in three price classes and can order it straight away.',
      faqSections: true,
      sections: [
        {
          h2: 'How do I know which darts suit someone?',
          p: [
            'A dart suits someone when its weight, length, thickness and barrel shape match their hand and their throw. You don’t have to work that out yourself. DartFit estimates the size of the hand from their height and hand type, draws the ideal dart and compares it with {darts} real sets.',
            'If you know where they hold the dart and how it flies, the advice gets sharper. If you don’t, choose "Not sure"; DartFit then takes the most common answer and picks a safe middle course.',
          ],
        },
        {
          h2: 'What weight darts should I buy as a gift?',
          p: [
            'If you know nothing, a set of {q25W} to {q75W} g is a safe choice, because that is where the middle half of the {darts} darts in our catalogue sits. Heavier darts forgive a shaky throw but tire the arm. If they already throw their own darts, sneak a look at the weight on the box.',
          ],
        },
        {
          h2: 'Can I give darts as a gift without scanning their hand?',
          p: [
            'Yes, and that is exactly what these questions are for. If you’re buying darts for your dad or your girlfriend, you can’t scan their hand, but you do know roughly how tall they are. From that height and their hand type DartFit estimates how big the hand is, so no scan or card is needed at all.',
          ],
        },
        {
          h2: 'What is a good gift for someone who has just started darts?',
          p: [
            'A good first present is a set of 80 or 90% tungsten darts of about 22 to 24 g with a straight barrel. It forgives a grip that hasn’t settled yet. Expect to spend about €30 to €60, and add a pack of spare flights and shafts, because beginners break those quickly.',
          ],
        },
        {
          h2: 'How do you measure hand size for darts?',
          p: [
            'DartFit measures a hand with your phone’s camera. With a card in bank-card format (85.6 × 54 mm) next to the hand, such as a bank card, a loyalty card or a modern ID card, the size is exact. For a gift we estimate the size from height, because the hand you’re buying for usually isn’t there.',
            'With a ruler, measure the hand length from the crease at the wrist to the tip of the middle finger.',
          ],
        },
        {
          h2: 'Can I return darts if they don’t suit?',
          p: [
            'Usually, yes. If you buy online from a shop in the EU or the UK, you can send the darts back within 14 days of delivery without giving a reason. You may look at them, but if they have been thrown, the shop can keep part of the money. Many shops allow longer around the holidays, so check their terms.',
            'In a high-street shop, an exchange is a favour from the shop, not a right. Ask before you buy, and keep the receipt.',
          ],
        },
      ],
      faq: [
        [
          'What if I don’t know how they throw?',
          'Choose "Not sure". DartFit takes the most common answer and shows a safe middle choice.',
        ],
        [
          'Which price class makes a good present?',
          'For most gifts, standard (up to €80) is the sweet spot: 90% tungsten, slim and durable. DartFit also shows the best budget dart (up to €50) and the best premium dart.',
        ],
      ],
    },
  ],
};
