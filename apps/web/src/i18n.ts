import { formatDate, formatNum } from './format';
import { de } from './i18n.de';
export type Lang = 'nl' | 'en' | 'de';

const nl = {
  'nav.me': 'Mijn fits',

  'hs.tap': 'Tik hier om je eigen hand te meten',
  'hs.aria': 'Animatie: een hand wordt gemeten, de ideale dart ontstaat en drie darts worden ertegen gelegd.',
  'hs.step.scan': 'Hand scannen',
  'hs.step.measure': 'Maten opnemen',
  'hs.step.ask': 'Twee vragen',
  'hs.step.model': 'Jouw ideale dart',
  'hs.step.compare': 'Darts vergelijken',
  'hs.step.best': 'Beste match',
  'fit.s.scan': 'Jouw hand',
  'fit.s.measure': 'Jouw maten',
  'fit.s.ask': 'Jouw antwoorden',
  'fit.s.model': 'Jouw ideale dart',
  'fit.s.best': 'Jouw beste match',
  'fit.win': 'Bullseye!',
  'hs.twin': 'Je gooit als: {name}',
  'fit.win.total': '{n}% match',
  'fit.see': 'Laat mijn darts zien',
  'fit.skip': 'Sla over',
  'fit.working': 'We rekenen je darts uit…',
  'partner.tag': 'Partner',
  'partner.darting.sub': 'De winkel heet nu GameMaster en bezorgt snel in de VS en Canada.',
  'partner.darting.go': 'Shop bij Darting.com',
  'hs.ideal': 'jouw ideaal',
  'land.title': 'Vind darts die echt lekker in je hand liggen',
  'land.sticky.sub': 'Gratis · ongeveer een minuut',
  'land.cta': 'Meet mijn hand',
  'home.gift.title': 'Darts kopen voor een ander?',
  'home.gift.sub': 'Met deze simpele vragenlijst schatten we welke dart het beste bij diegene past.',
  'land.chip.match': 'match',
  'land.tiers.title': 'Voor elk budget een goede dart',
  'land.tiers.sub':
    'Je krijgt er altijd drie te zien: eentje voor in de kroeg, eentje voor je vaste clubavond en eentje zoals de profs ze gooien. Ze passen alle drie bij jouw hand.',
  'land.tier.budget': 'Kroegheld',
  'land.tier.standard': 'Clubavond',
  'land.tier.premium': 'Profeditie',
  'land.tier.upto': 'tot {price}',
  'land.tier.top': 'vanaf {price}',
  'land.how.title': 'Zo vinden we samen je nieuwe lievelingsdarts',
  'land.how1': 'Houd je hand voor de camera.',
  'land.how1.s': 'Je telefoon ziet hoe je hand gebouwd is, en de foto blijft gewoon bij jou.',
  'land.how2': 'Vertel ons hoe je gooit.',
  'land.how2.s': 'Dat zijn een paar tikjes, en je hoeft er geen verstand van te hebben.',
  'land.how3': 'Kies de darts die jij mooi vindt.',
  'land.how3.s': 'Je ziet er drie die goed in je hand liggen, en je kunt ze meteen bestellen.',
  'land.pros.title': 'Benieuwd welke prof net zo gooit als jij?',
  'land.pros.sub':
    'Elke prof gooit met net een andere dart. Als we je hand kennen, laten we zien wiens dart het meest op die van jou lijkt.',
  'land.shelf.title': 'Populaire darts in de winkel',
  'land.shelf.all': 'Alle {n} darts',
  'land.end.title': 'Zin om je nieuwe lievelingsdarts te vinden?',
  'land.end.sub': 'Het kost je ongeveer een minuut, en daarna weet je ook welke prof net zo gooit als jij.',
  'darts.filter': 'Filter op gewicht',
  'darts.w.all': 'Alle',
  'darts.w.light': '≤ 20 g',
  'darts.w.mid': '21–23 g',
  'darts.w.heavy': '24 g +',
  'darts.count': '{n} darts',
  'darts.empty': 'Die kennen we niet. Probeer eens een andere naam, of kijk bij alle gewichten.',
  'darts.more': 'Laat meer darts zien',

  'scan.title': 'Ontdek welke darts bij je hand passen',
  'scan.setup':
    'Leg een pasje op tafel, leg je hand er plat onder met je vingers een beetje uit elkaar, en houd je telefoon recht erboven zodat allebei in beeld zijn.',
  'scan.slow':
    'Het laden duurt wat langer dan normaal, waarschijnlijk door je verbinding. Wacht gerust nog even, of ga verder zonder scan.',
  'scan.loading': 'Handherkenning laden…',
  'scan.blocked': 'We kunnen je camera niet openen',
  'scan.blocked.sub':
    'Je browser moet je camera mogen gebruiken. Geef hem toestemming en probeer het opnieuw, of kies een van de andere manieren hieronder.',
  'scan.blocked.busy':
    'Misschien gebruikt een andere app je camera nog. Sluit die app en probeer het opnieuw, of kies een van de andere manieren hieronder.',
  'scan.blocked.none':
    'We kunnen op dit apparaat geen camera vinden. Dat geeft niet, want je kunt ook een foto van je hand kiezen of verdergaan zonder scan.',
  'scan.nomodel': 'De handherkenning laadt niet',
  'scan.nomodel.sub':
    'Waarschijnlijk is je verbinding even weg. Probeer het zo nog eens, of ga verder zonder scan.',
  'scan.rescue.retry': 'Probeer het opnieuw',
  'scan.skip': 'Verder zonder scan',
  'scan.photo.free': 'Maak een foto van je hand',
  'scan.photo.nocard': 'Er ligt geen pasje op de foto',
  'scan.qr.title': 'Zit je achter een computer?',
  'scan.qr.sub': 'Richt de camera van je telefoon op deze code, dan ga je daar verder.',
  'scan.qr.alt': 'QR-code die de scan op je telefoon opent',
  'scan.manual': 'Meet liever met een liniaal',
  'scan.start': 'Start de scan',
  'scan.extra':
    'Heb je een pasje bij de hand? Leg het naast je hand, dan meten we precies hoe groot die is. Elk pasje is goed, van je bankpas tot je klantenkaart.',
  'scan.extra.btn': 'Scan met pasje',
  'scan.extra.badge': 'Nauwkeurigst',
  'scan.vf.addcard': '+ Pasje erbij (nauwkeuriger)',
  'scan.setup.free': 'Je hand, plat en met gespreide vingers voor de camera',
  'scan.stuck':
    'Lukt het niet? Zoek een plek met goed licht en houd je telefoon recht boven de tafel, zodat je hele hand en het hele pasje in beeld zijn. Een foto maken kan ook.',
  'scan.stuck.free':
    'Lukt het niet? Zoek een plek met goed licht en houd je hele hand plat in beeld, met je vingers een klein beetje uit elkaar.',
  'analyse.unscaled':
    'Hoe groot je hand is, schatten we straks uit je lengte. Wil je het precies weten, leg er dan de volgende keer een pasje naast.',
  'analyse.ratio.long': 'Je hebt vrij lange vingers voor je handpalm, zo’n {n}% langer dan de meeste mensen.',
  'analyse.ratio.short':
    'Je hebt vrij korte vingers voor je handpalm, zo’n {n}% korter dan de meeste mensen.',
  'analyse.ratio.avg': 'Je vingers en je handpalm zijn mooi in verhouding, zoals bij de meeste mensen.',
  'q.body.unscaled': 'Vul je lengte in, dan schatten we daaruit hoe groot je hand is.',
  'r.unscaled':
    'We hebben de grootte van je hand geschat uit je lengte. Heb je een pasje bij de hand, dan meten we hem precies.',
  'r.unscaled.again': 'Opnieuw scannen met een pasje',
  'r.unscaled.avg':
    'We zijn uitgegaan van een gewone hand, omdat we je lengte niet weten. Heb je een pasje bij de hand, dan meten we hem precies.',
  'r.noscan.again': 'Scan je hand',
  'r.gone.title': 'Deze fit kunnen we niet openen',
  'r.gone.sub':
    'Als je geen account hebt, bewaren we een fit negentig dagen. Misschien is die tijd om, of hoort deze fit bij het account van iemand anders. Meet je hand gerust opnieuw, dat duurt maar een minuut.',
  'scan.card_here': 'Leg je pasje hier',
  'scan.vf.cover': 'Laat geen persoonlijke gegevens zien\nElk gewoon pasje werkt',
  'scan.card_any': 'Elk gewoon pasje',
  'scan.status.no_hand': 'Leg je hand plat in beeld',
  'scan.status.out_of_frame': 'Een stukje van je hand valt buiten beeld',
  'scan.status.fingers_closed': 'Spreid je vingers nog een klein beetje',
  'scan.status.fingers_bent': 'Leg je vingers lekker gestrekt neer',
  'scan.status.hand_tilted': 'Leg je hand helemaal plat',
  'scan.status.no_card': 'Leg je pasje ook even in beeld',
  'scan.status.card_skew': 'Houd je telefoon recht boven de tafel',
  'scan.status.overlap': 'Schuif je hand iets van het pasje af',
  'scan.status.measuring': 'Mooi, even stilhouden… {n} van {total}',
  'scan.status.done': 'Gelukt!',
  'scan.status.no_hand.free': 'Houd je hand plat voor de camera',
  'scan.status.fingers_bent.free': 'Strek je vingers lekker',
  'scan.status.hand_tilted.free': 'Houd je hand recht voor de camera, niet schuin',
  'scan.vf.table': 'Leg je hand en het pasje naast elkaar plat op tafel.',
  'scan.vf.free': 'Draai je palm weg van de camera, of leg je hand plat op tafel.',
  'scan.tap_hint': 'Tik op de vier hoeken van je pasje',
  'scan.tap_fallback': 'Hoeken zelf aanwijzen',

  'manual.title': 'Meet je hand',
  'manual.lead': 'Van polsplooi tot top middelvinger.',
  'manual.length': 'Handlengte in millimeter',
  'manual.go': 'Verder',
  'manual.range': 'Vul een maat tussen 130 en 240 mm in',

  'analyse.title': 'Dat is je hand',
  'analyse.handLength': 'Handlengte',
  'analyse.palmWidth': 'Knokkelbreedte',
  'analyse.middleLength': 'Middelvinger',
  'analyse.indexLength': 'Wijsvinger',
  'analyse.spread': 'We hebben je hand {n} keer gemeten, en die metingen lagen ongeveer {s} mm uit elkaar.',
  'analyse.next': 'Verder',

  'q.title': 'Hoe gooi jij het liefst?',
  'q.tip.steel': 'Sisal',
  'q.tip.soft': 'Elektronisch',
  'q.hold': 'Waar houd je hem vast?',
  'q.hold.front': 'Voorin',
  'q.hold.middle': 'In het midden',
  'q.hold.rear': 'Achterin',
  'q.fingers': 'Hoeveel vingers raken de dart?',
  'q.throw': 'Hoe vliegt je dart naar het bord?',
  'q.grip': 'Hoeveel grip voel je graag?',
  'q.grip.1': 'Lekker glad',
  'q.grip.5': 'Extra grip',
  'q.back': 'Terug',
  'q.next': 'Verder',
  'q.progress': 'Vraag {i} van {n}',
  'q.hold.hint': 'Kijk even waar je duim zit als je de dart vasthoudt.',
  'q.grip.hint': 'Hoe ruwer de barrel, hoe steviger je dart in je vingers zit.',
  'q.submit': 'Zoek mijn darts',

  'r.title': 'Jouw darts',
  'r.role.best': 'Beste match',
  'r.role.alternative': 'Ook goed',
  'r.role.value': 'Voordeligst',
  'r.role.branch_out': 'Probeer eens iets anders',
  'r.buy': 'Bekijk bij {shop}',
  'r.search': 'Zoek bij {shop}',
  'r.none':
    'We kennen nog geen {tip} die bij je past. Kom gerust een keer terug, want er komen steeds nieuwe darts bij.',
  'r.twin': 'Je gooit als',
  'pp.photo': 'Foto:',
  'pp.cropped': '(bijgesneden)',
  'r.split.shape': 'Pasvorm',
  'r.split.style': 'Stijl',
  'r.split.total': 'Totaal',
  'r.alert.title': 'Zullen we het laten weten als er een nog betere is?',
  'r.alert.sub':
    'Er komen steeds nieuwe darts uit. Past er eentje nog beter bij je hand, dan krijg je een mailtje van ons, en anders hoor je niets.',
  'r.alert.email': 'E-mailadres',
  'r.alert.placeholder': 'jij@voorbeeld.nl',
  'r.alert.send': 'Hou me op de hoogte',
  'r.alert.age': 'Ik ben 16 jaar of ouder',
  'r.alert.fine': 'Afmelden kan altijd met één klik.',
  'r.alert.on': 'Dat is geregeld. Zodra er een dart komt die nog beter bij je past, krijg je een mailtje.',
  'r.alert.bad': 'Er klopt iets niet aan dat e-mailadres. Kijk je het nog even na?',
  'r.alert.needage': 'Vink nog even aan dat je 16 jaar of ouder bent.',
  'r.alert.error': 'Dat lukte even niet. Probeer het zo nog eens.',
  'r.again': 'Opnieuw',
  'r.share': 'Bewaar de link naar je darts',
  'r.copied': 'Link gekopieerd',
  'r.drawing': 'De omtrek van je ideale barrel, met die van deze dart eroverheen',
  'r.legend.zone': 'jouw ideale dart',
  'r.method': 'Hoe we dit uitrekenen',

  'signin.title': 'Bewaar je fit',
  'signin.lead':
    'Vul je e-mailadres in, dan sturen we je een link waarmee je meteen bent ingelogd. Een wachtwoord heb je niet nodig.',
  'signin.email': 'E-mailadres',
  'signin.alerts': 'Mail me als er een nieuwe dart uitkomt die beter bij mijn fit past',
  'signin.age': 'Ik ben 16 jaar of ouder',
  'signin.send': 'Stuur inloglink',
  'signin.sent': 'Kijk maar in je mail, daar staat je link. Hij werkt twintig minuten.',
  'signin.expired':
    'Deze link werkt niet meer, omdat hij te oud is of al een keer gebruikt. Vraag gerust een nieuwe aan.',
  'signin.error': 'Dat lukte niet. Kijk even of je e-mailadres klopt.',
  'signin.privacy': 'Zie ons privacybeleid',

  'save.title': 'Zullen we deze fit voor je bewaren?',
  'save.sub': 'Dan staat hij altijd voor je klaar en hoef je je hand niet opnieuw te meten.',
  'save.email': 'E-mailadres',
  'save.name': 'Naam van deze fit',
  'save.name.ph': 'Bijvoorbeeld Mijn nieuwe darts',
  'save.remember': 'Blijf ingelogd op deze browser',
  'save.go': 'Fit opslaan',
  'save.later': 'Nu niet',
  'save.check':
    'Je fit is bewaard. Kijk nog even in je mail en tik op de link, dan weten we dat het jouw adres is.',
  'save.alerts': 'Mail me als er een dart uitkomt die nog beter bij me past',
  'save.alerts.sub':
    'Er komen steeds nieuwe darts uit. Je hoort het alleen als er een is die beter bij je hand past.',
  'save.check.alerts':
    'Je fit is bewaard en je hoort van ons als er een betere dart komt. Kijk nog even in je mail en tik op de link, dan weten we dat het jouw adres is.',
  'save.done': 'Je fit is bewaard. Op deze telefoon of computer vind je hem altijd terug onder Mijn fits.',
  'save.done.alerts':
    'Je fit is bewaard en je hoort van ons als er een betere dart komt. Op deze telefoon of computer vind je hem terug onder Mijn fits.',
  'save.done.link':
    'Je fit is bewaard. Onderaan de volgende pagina kun je de link ernaartoe kopiëren, zodat je hem altijd terugvindt.',
  'me.local': 'Deze fits staan alleen op dit apparaat.',
  'me.signin': 'Log in voor al je fits',
  'me.title': 'Mijn fits',
  'me.empty': 'Je hebt nog niets bewaard. Meet je hand, dan staan je darts hier voor je klaar.',
  'me.alerts': 'Mail me als er een nieuwe dart is die beter bij me past',
  'me.feedback': 'Feedbackvraag na een aankoop',
  'me.export': 'Download mijn gegevens',
  'me.delete': 'Verwijder mijn account',
  'me.delete.confirm':
    'Weet je het zeker? We gooien dan meteen al je fits en voorkeuren weg, en dat kunnen we niet terugdraaien.',
  'me.signout': 'Uitloggen',

  'footer.guides': 'Gidsen',
  'footer.popular': 'Leuk om te lezen',
  'a11y.skip': 'Naar de inhoud',
  'footer.disclosure':
    'Koop je via een link op deze site, dan krijgen wij soms een kleine commissie. Welke darts je te zien krijgt, verandert daar niet door.',
  'footer.privacy': 'Privacy',
  'footer.method': 'Hoe het werkt',
  'error.generic': 'Dat lag aan ons. Probeer het nog een keer, dan lukt het meestal wel.',
  'error.title': 'Er ging iets mis',
  'error.retry': 'Probeer het opnieuw',
  'error.offline':
    'We kunnen je darts nu even niet ophalen. Waarschijnlijk is je verbinding weg, dus probeer het zo nog eens.',
  'nav.darts.short': 'Darts',
  'scan.status.tap_needed': 'We zien je pasje niet goed. Wil je de hoeken zelf aanwijzen?',
  'scan.tap_count': '{n} van 4 hoeken',
  'scan.photo': 'Foto kiezen',
  'scan.unavailable': 'Camera werkt niet in deze preview. Meet met een liniaal.',
  'scan.photo.unreadable': 'Die foto krijgen we niet open. Probeer er eens een andere, of maak een nieuwe.',
  'scan.photo.badcorners':
    'Dat klopt niet helemaal, want zo zou je hand een heel vreemde maat hebben. Tik de vier hoeken van je pasje nog eens aan.',
  'scan.tap_back': 'Terug naar de camera',
  'r.setup.title': 'Wat zet je er achterop?',
  'r.setup.line.gift':
    'Doe er een {shaft} shaft en een {flight} flight bij. Ze kosten bijna niets en gaan weleens stuk, dus een paar extra is nooit verkeerd.',
  'r.setup.line':
    'Begin met een {shaft} shaft en een {flight} flight. Ze kosten bijna niets, dus probeer gerust ook eens iets anders en kijk wat het met je worp doet.',
  'r.setup.short': 'korte',
  'r.setup.inbetween': 'halflange',
  'r.setup.medium': 'medium',
  'r.setup.slim': 'slank',
  'r.setup.standard': 'standaard',
  'r.legend.this': 'deze dart',
  'r.alts.title': 'Deze passen ook mooi bij je',
  'darts.title': 'Alle darts',
  'darts.check': 'We kijken dit gewicht nog na',
  'darts.search': 'Zoek merk of speler',
  'manual.what': 'pols → top',
  'q.fingers.unit': '{n} vingers',
  'fit.title': 'Je dart wordt berekend',
  'fit.found': 'Match gevonden',
  'fit.r.length': 'lengte',
  'fit.r.weight': 'gewicht',
  'fit.r.diameter': 'dikte',
  'fit.none': 'Geen match',
  'r.tiers': 'Prijsklasse',
  'r.tier.budget': 'Kroegheld',
  'r.tier.standard': 'Clubavond',
  'r.tier.premium': 'Profeditie',
  'r.tier.none': 'geen match',
  'r.guide': 'richtprijs',
  'media.model': 'Model',
  'media.photo': 'Foto',
  'media.match': 'Model match',
  'r.overlap': 'lijkt op jouw ideale dart',
  'media.label': 'Weergave',
  'media.alt': 'Productfoto van {name}',
  'q.shop': 'Waar koop je meestal je darts?',
  'q.shop.gift': 'Waar koop je de darts?',
  'q.shop.hint': 'Dan laten we alleen winkels zien die bij jou bezorgen.',
  'q.shop.other': 'Ander land…',
  'q.body': 'Hoe lang ben je?',
  'q.body.height': 'Lengte in cm',
  'q.body.why': 'Hoe langer je bent, hoe vlakker je kunt gooien. Zo weten wij welk gewicht bij je past.',
  'q.body.range': 'Vul een lengte in tussen de 130 en 220 cm.',
  'region.label': 'Land en taal',
  'region.lang': 'Taal',
  'region.note': 'Je land bepaalt in welke winkels we zoeken.',
  'region.welcome': 'Waar koop je je darts?',
  'region.popular': 'Veel gekozen',
  'region.all': 'Alle landen',
  'region.search': 'Zoek een land',
  'start.gift': 'Darts als cadeau?',
  'r.alert.later': 'Nu niet, laat mijn darts zien',
  'r.alert.check':
    'Dat is geregeld. We hebben je ook een mail gestuurd met een link; tik die aan als je wilt dat we je fit bewaren.',
  'r.alert.confirmed': 'Dank je wel, je fit is bewaard en je hoort van ons als er een betere dart komt.',
  'q.hand': 'Wat voor handen heb je?',
  'q.hand.gift': 'Wat voor handen heeft de speler?',
  'q.hand.hint': 'Kijk naar je vingers naast je handpalm.',
  'q.hand.hint.gift': 'Twijfel je? Kies dan "Weet ik niet".',
  'q.hand.slender': 'Lang en slank',
  'q.hand.average': 'Gemiddeld',
  'q.hand.stubby': 'Kort en stevig',
  'q.hand.unsure': 'Weet ik niet',
  'q.body.gift': 'Hoe lang is de speler?',
  'q.body.why.gift': 'Je hoeft het niet precies te weten. We schatten er alleen mee hoe groot de hand is.',
  'q.hold.gift': 'Waar pakt de speler de dart vast?',
  'q.fingers.gift': 'Met hoeveel vingers gooit de speler?',
  'q.throw.gift': 'Hoe vliegt de dart van de speler?',
  'q.grip.gift': 'Hoeveel grip vindt de speler fijn?',
  'q.grip.hint.gift': 'Weet je het niet? Laat hem in het midden staan.',
  'share.title': 'Deel je resultaat',
  'share.sub':
    'Laat je vrienden zien met welke prof je te vergelijken bent, en daag ze uit om het ook te proberen.',
  'share.button': 'Delen',
  'share.result': 'Deel mijn resultaat',
  'share.whatsapp': 'WhatsApp',
  'share.copy': 'Kopieer',
  'share.copied': 'Link gekopieerd.',
  'share.card.like': 'Ik gooi als',
  'share.card.mine': 'Mijn dart',
  'share.card.ideal': 'Mijn ideale dart',
  'share.card.cta': 'Welke dart past bij jou? findyourdarts.com',
  'share.text.like': 'Ik gooi als {pro}: mijn dart past {pct}%. Welke prof ben jij?',
  'share.text.mine': 'Mijn dart is de {dart}: {pct}% match. Welke dart past bij jou?',
  'share.text.gift': 'Deze dart past bij mij: de {dart}.',
  'share.gift.title': 'Stuur je resultaat terug',
  'share.gift.title.named': 'Stuur je resultaat naar {name}',
  'share.gift.sub':
    'Dan weet diegene precies welke dart bij je past. Alleen de dart gaat mee, de maten van je hand niet.',
  'shared.kicker': 'Gedeeld resultaat',
  'shared.like': 'Je vriend gooit als {pro}',
  'shared.title': 'De dart van je vriend',
  'shared.lead':
    'Je vriend heeft zijn of haar hand laten meten, en deze dart paste het best. Wil jij weten welke bij jou past?',
  'shared.gift.kicker': 'Voor je cadeau',
  'shared.gift.title': 'Deze dart past bij de speler',
  'shared.gift.lead':
    'De speler heeft zijn of haar hand gemeten en dit is de dart die er het best bij past. Je kunt hem hier meteen bestellen.',
  'shared.you': 'Welke dart past bij jou?',
  'gift.title': 'Darts als cadeau?',
  'gift.send.title': 'Wil je het precies weten?',
  'gift.send.sub':
    'Stuur diegene een link om zelf te meten, dan krijg jij de beste dart terug. Het verklapt alleen wel een beetje wat je van plan bent.',
  'gift.send.make': 'Maak de link',
  'gift.send.text': 'Hoi! Wil je hier even je hand laten meten? Dan weet ik welke dart bij je past.',
  'gift.self.title': 'Houd het een verrassing',
  'gift.self.sub':
    'Je weet binnen een minuut welke darts in zijn of haar hand liggen, en diegene merkt er niets van.',
  'gift.self.go': 'Vind de passende darts',
  'gift.banner':
    'Iemand wil graag weten welke dart bij je past. Laat je hand meten, dan stuur je aan het eind het resultaat terug.',
  'gift.banner.named':
    '{name} wil graag weten welke dart bij je past. Laat je hand meten, dan stuur je aan het eind het resultaat terug.',
  'pm.open': 'Bekijk wat jullie gemeen hebben',
  'pm.lead.exact':
    'Van alle profs die we kennen, gooit {name} met de dart die het meest op jouw ideale dart lijkt.',
  'pm.lead.signature':
    'Van alle profs die we kennen, lijkt de dart van {name} het meest op jouw ideale dart.',
  'pm.common': 'Wat hebben jullie gemeen?',
  'pm.other.shape': 'Jullie darts hebben niet precies dezelfde vorm.',
  'pm.same.shape': 'Jullie darts hebben dezelfde vorm.',
  'pm.same.weight': 'Ze zijn even zwaar.',
  'pm.heavier': 'Die van {name} is iets zwaarder.',
  'pm.lighter': 'Die van {name} is iets lichter.',
  'pm.same.length': 'Je vingers hebben er net zoveel ruimte op als op je eigen ideale dart.',
  'pm.longer': 'De barrel van {name} is wat langer, dus daarop hebben je vingers meer ruimte.',
  'pm.shorter': 'De barrel van {name} is wat korter, dus daarop zitten je vingers dichter bij elkaar.',
  'pm.thicker': 'En hij is een beetje dikker, dus je hebt meer om vast te houden.',
  'pm.thinner': 'En hij is een beetje slanker.',
  'pm.more': 'Deze profs komen ook dichtbij',
  'pm.guide': 'Lees meer over de dart van {name}',
  'pm.back': 'Terug naar je darts',
  'region.close': 'Sluiten',
  'shelf.line': '{hold} Hij heeft {grip}.',
  'shelf.grip.1': 'een gladde barrel',
  'shelf.grip.2': 'een lichte grip',
  'shelf.grip.3': 'een fijne, gemiddelde grip',
  'shelf.grip.4': 'een stevige grip',
  'shelf.grip.5': 'heel veel grip',
  'shelf.hold.front': 'Fijn als je je dart voorin vasthoudt.',
  'shelf.hold.middle': 'Fijn als je je dart in het midden vasthoudt.',
  'shelf.hold.rear': 'Fijn als je je dart achterin vasthoudt.',
  'r.notes.title': 'Waarom hij bij je past',
  'r.note.len.same': 'Je vingers hebben er precies genoeg ruimte op.',
  'r.note.len.longer': 'Hij is wat langer dan je ideale dart, dus je vingers hebben alle ruimte.',
  'r.note.len.shorter':
    'Hij is wat korter dan je ideale dart, dus je vingers zitten lekker dicht bij elkaar.',
  'r.note.w.same': 'Het gewicht is precies goed voor hoe jij gooit.',
  'r.note.w.heavier':
    'Hij is een tikje zwaarder dan we voor je hadden getekend, dus hij voelt lekker stevig.',
  'r.note.w.lighter':
    'Hij is een tikje lichter dan we voor je hadden getekend, dus hij gaat vlot uit je hand.',
  'r.note.shape.same': 'En de vorm is die we zelf ook voor jouw grip zouden kiezen.',
  'r.note.shape.diff':
    'De vorm is net iets anders dan we hadden getekend, dus kijk even of hij goed onder je vingers ligt.',
  'r.notes.title.gift': 'Waarom hij bij de speler past',
  'r.note.len.same.gift': 'De vingers van de speler hebben er precies genoeg ruimte op.',
  'r.note.len.longer.gift':
    'Hij is wat langer dan de ideale dart voor de speler, dus de vingers hebben alle ruimte.',
  'r.note.len.shorter.gift':
    'Hij is wat korter dan de ideale dart voor de speler, dus de vingers zitten lekker dicht bij elkaar.',
  'r.note.w.same.gift': 'Het gewicht is precies goed voor de worp van de speler.',
  'r.note.w.heavier.gift':
    'Hij is een tikje zwaarder dan we voor de speler hadden getekend, dus hij voelt lekker stevig.',
  'r.note.w.lighter.gift':
    'Hij is een tikje lichter dan we voor de speler hadden getekend, dus hij gaat vlot uit de hand.',
  'r.note.shape.same.gift': 'En de vorm is die we zelf ook voor deze grip zouden kiezen.',
  'r.note.shape.diff.gift':
    'De vorm is net iets anders dan we hadden getekend, maar dat hoeft geen probleem te zijn.',
  'r.note.match': '{n}% match',
  'meta.title': 'DartFit: vind steeltip darts die lekker in je hand liggen',
  'meta.desc':
    'Je weet in ongeveer een minuut welke steeltip darts het best in je hand liggen, en welke prof net zo gooit als jij.',
};

type Key = keyof typeof nl;

const en: Record<Key, string> = {
  'nav.me': 'My fits',

  'hs.tap': 'Tap here to measure your own hand',
  'hs.aria': 'Animation: a hand is measured, the ideal dart takes shape and three darts are laid over it.',
  'hs.step.scan': 'Scanning your hand',
  'hs.step.measure': 'Taking measurements',
  'hs.step.ask': 'Two questions',
  'hs.step.model': 'Your ideal dart',
  'hs.step.compare': 'Comparing darts',
  'hs.step.best': 'Best match',
  'fit.s.scan': 'Your hand',
  'fit.s.measure': 'Your measurements',
  'fit.s.ask': 'Your answers',
  'fit.s.model': 'Your ideal dart',
  'fit.s.best': 'Your best match',
  'fit.win': 'Bullseye!',
  'hs.twin': 'You throw like: {name}',
  'fit.win.total': '{n}% match',
  'fit.see': 'Show me my darts',
  'fit.skip': 'Skip',
  'fit.working': 'Working out your darts…',
  'partner.tag': 'Partner',
  'partner.darting.sub': 'The shop is called GameMaster now, and it ships quickly across the US and Canada.',
  'partner.darting.go': 'Shop at Darting.com',
  'hs.ideal': 'your ideal',
  'land.title': 'Find darts that actually feel right in your hand',
  'land.sticky.sub': 'Free · about a minute',
  'land.cta': 'Measure my hand',
  'home.gift.title': 'Buying darts for someone else?',
  'home.gift.sub': 'With this simple questionnaire, we work out which dart suits them best.',
  'land.chip.match': 'match',
  'land.tiers.title': 'A good dart for every budget',
  'land.tiers.sub':
    'You always get to see three: one for down the pub, one for league night and one like the pros throw. All three suit your hand.',
  'land.tier.budget': 'Pub hero',
  'land.tier.standard': 'League night',
  'land.tier.premium': 'Pro edition',
  'land.tier.upto': 'up to {price}',
  'land.tier.top': 'from {price}',
  'land.how.title': 'How we help you find your next favourite set of arrows',
  'land.how1': 'Hold your hand up to the camera.',
  'land.how1.s': 'Your phone sees how your hand is built, and the photo simply stays with you.',
  'land.how2': 'Tell us a little about how you throw.',
  'land.how2.s': 'It’s just a few taps, and you don’t need to know anything about darts.',
  'land.how3': 'Choose the darts you like.',
  'land.how3.s': 'You’ll see three that sit well in your hand, and you can order them right away.',
  'land.pros.title': 'Curious which pro throws a dart like yours?',
  'land.pros.sub':
    'Every pro throws a slightly different dart. Once we know your hand, we’ll show you whose dart is most like yours.',
  'land.shelf.title': 'Everyday favourites in the shop',
  'land.shelf.all': 'See all {n} darts',
  'land.end.title': 'Fancy finding your next favourite darts?',
  'land.end.sub': 'It takes about a minute, and then you’ll also know which pro throws just like you.',
  'darts.filter': 'Filter by weight',
  'darts.w.all': 'All',
  'darts.w.light': '≤ 20 g',
  'darts.w.mid': '21–23 g',
  'darts.w.heavy': '24 g +',
  'darts.count': '{n} darts',
  'darts.empty': 'We don’t know that one. Try another name, or look at all weights.',
  'darts.more': 'Show more darts',

  'scan.title': 'Discover which darts suit your hand',
  'scan.setup':
    'Lay a bank card on the table, put your hand flat just below it with your fingers slightly apart, and hold your phone straight above so both fit in the picture.',
  'scan.slow':
    'Loading is taking a bit longer than usual, probably because of your connection. Feel free to wait a moment, or carry on without a scan.',
  'scan.loading': 'Loading hand recognition…',
  'scan.blocked': 'We can’t open your camera',
  'scan.blocked.sub':
    'Your browser needs permission to use your camera. Allow it and try again, or choose one of the other ways below.',
  'scan.blocked.busy':
    'Another app may still be using your camera. Close that app and try again, or choose one of the other ways below.',
  'scan.blocked.none':
    'We can’t find a camera on this device. That’s fine, because you can also choose a photo of your hand or carry on without a scan.',
  'scan.nomodel': 'Hand recognition won’t load',
  'scan.nomodel.sub':
    'Your connection has probably dropped for a moment. Try again shortly, or carry on without a scan.',
  'scan.rescue.retry': 'Try again',
  'scan.skip': 'Carry on without a scan',
  'scan.photo.free': 'Take a photo of your hand',
  'scan.photo.nocard': 'There’s no card in the photo',
  'scan.qr.title': 'Sitting at a computer?',
  'scan.qr.sub': 'Point your phone’s camera at this code and carry on there.',
  'scan.qr.alt': 'QR code that opens the scan on your phone',
  'scan.manual': 'Measure with a ruler instead',
  'scan.start': 'Start the scan',
  'scan.extra':
    'Got a card within reach? Put it next to your hand and we’ll measure exactly how big it is. Any card will do, from your bank card to a loyalty card.',
  'scan.extra.btn': 'Scan with a card',
  'scan.extra.badge': 'Most precise',
  'scan.vf.addcard': '+ Add a card (more precise)',
  'scan.setup.free': 'Your hand, flat with the fingers spread, in front of the camera',
  'scan.stuck':
    'Not working? Find a spot with good light and hold your phone straight above the table, so your whole hand and the whole card are in view. You can also take a photo.',
  'scan.stuck.free':
    'Not working? Find a spot with good light and hold your whole hand flat in view, with your fingers slightly apart.',
  'analyse.unscaled':
    'We’ll estimate how big your hand is from your height in a moment. If you want to know exactly, put a card next to it next time.',
  'analyse.ratio.long': 'Your fingers are quite long for your palm, about {n}% longer than most people’s.',
  'analyse.ratio.short': 'Your fingers are quite short for your palm, about {n}% shorter than most people’s.',
  'analyse.ratio.avg': 'Your fingers and your palm are nicely in proportion, like most people’s.',
  'q.body.unscaled': 'Enter your height and we’ll work out from it how big your hand is.',
  'r.unscaled':
    'We estimated the size of your hand from your height. If you have a card within reach, we can measure it exactly.',
  'r.unscaled.again': 'Scan again with a card',
  'r.unscaled.avg':
    'We assumed an ordinary hand, because we don’t know how tall you are. If you have a card within reach, we can measure it exactly.',
  'r.noscan.again': 'Scan your hand',
  'r.gone.title': 'We can’t open this fit',
  'r.gone.sub':
    'Without an account we keep a fit for ninety days. Maybe that time is up, or this fit belongs to someone else’s account. Feel free to measure your hand again, it only takes a minute.',
  'scan.card_here': 'Put your card here',
  'scan.vf.cover': 'Don’t show personal details\nAny standard card works',
  'scan.card_any': 'Any regular card',
  'scan.status.no_hand': 'Lay your hand flat where we can see it',
  'scan.status.out_of_frame': 'A bit of your hand is out of the picture',
  'scan.status.fingers_closed': 'Spread your fingers a little more for us',
  'scan.status.fingers_bent': 'Lay your fingers out nice and straight',
  'scan.status.hand_tilted': 'Lay your hand completely flat',
  'scan.status.no_card': 'Pop your card in the picture too',
  'scan.status.card_skew': 'Hold your phone straight above the table',
  'scan.status.overlap': 'Move your hand off the card a little',
  'scan.status.measuring': 'Lovely, hold still… {n} of {total}',
  'scan.status.done': 'Got it!',
  'scan.status.no_hand.free': 'Hold your hand up flat to the camera',
  'scan.status.fingers_bent.free': 'Stretch your fingers out',
  'scan.status.hand_tilted.free': 'Hold your hand straight on to the camera, not at an angle',
  'scan.vf.table': 'Lay your hand and the card flat on the table, side by side.',
  'scan.vf.free': 'Turn your palm away from the camera, or lay your hand flat on the table.',
  'scan.tap_hint': 'Tap the four corners of your card',
  'scan.tap_fallback': 'Point out the corners myself',

  'manual.title': 'Measure your hand',
  'manual.lead': 'Wrist crease to middle fingertip.',
  'manual.length': 'Hand length in millimetres',
  'manual.go': 'Next',
  'manual.range': 'Enter a length between 130 and 240 mm',

  'analyse.title': 'That’s your hand',
  'analyse.handLength': 'Hand length',
  'analyse.palmWidth': 'Knuckle width',
  'analyse.middleLength': 'Middle finger',
  'analyse.indexLength': 'Index finger',
  'analyse.spread': 'We measured your hand {n} times, and those measurements were about {s} mm apart.',
  'analyse.next': 'Next',

  'q.title': 'How do you like to throw?',
  'q.tip.steel': 'Bristle',
  'q.tip.soft': 'Electronic',
  'q.hold': 'Where do you hold it?',
  'q.hold.front': 'Near the front',
  'q.hold.middle': 'In the middle',
  'q.hold.rear': 'Towards the back',
  'q.fingers': 'How many fingers touch the dart?',
  'q.throw': 'How does your dart fly to the board?',
  'q.grip': 'How much grip do you like to feel?',
  'q.grip.1': 'Smooth and easy',
  'q.grip.5': 'Extra grippy',
  'q.back': 'Back',
  'q.next': 'Next',
  'q.progress': 'Question {i} of {n}',
  'q.hold.hint': 'Have a look at where your thumb sits when you hold the dart.',
  'q.grip.hint': 'The rougher the barrel, the more firmly your dart sits in your fingers.',
  'q.submit': 'Find my darts',

  'r.title': 'Your darts',
  'r.role.best': 'Best match',
  'r.role.alternative': 'Also good',
  'r.role.value': 'Best value',
  'r.role.branch_out': 'Try something different',
  'r.buy': 'View at {shop}',
  'r.search': 'Search {shop}',
  'r.none':
    'We don’t know a {tip} that suits you yet. Do come back sometime, because we keep adding new darts.',
  'r.twin': 'You throw like',
  'pp.photo': 'Photo:',
  'pp.cropped': '(cropped)',
  'r.split.shape': 'Shape match',
  'r.split.style': 'Style match',
  'r.split.total': 'Total',
  'r.alert.title': 'Shall we let you know if an even better one turns up?',
  'r.alert.sub':
    'New darts come out all the time. If one suits your hand even better we’ll send you an email, and otherwise you won’t hear from us.',
  'r.alert.email': 'Email address',
  'r.alert.placeholder': 'you@example.com',
  'r.alert.send': 'Keep me posted',
  'r.alert.age': "I'm 16 or older",
  'r.alert.fine': 'You can always unsubscribe with one click.',
  'r.alert.on':
    'That’s sorted. As soon as a dart comes along that suits you even better, you’ll get an email.',
  'r.alert.bad': 'Something isn’t right with that email address. Could you check it?',
  'r.alert.needage': 'Please tick that you’re 16 or older.',
  'r.alert.error': 'That didn’t work just now. Please try again in a moment.',
  'r.again': 'Start over',
  'r.share': 'Keep the link to your darts',
  'r.copied': 'Link copied',
  'r.drawing': 'The outline of your ideal barrel, with this dart’s drawn over it',
  'r.legend.zone': 'your ideal dart',
  'r.method': 'How we work this out',

  'signin.title': 'Keep your fit',
  'signin.lead':
    'Fill in your email address and we’ll send you a link that signs you in right away. You don’t need a password.',
  'signin.email': 'Email address',
  'signin.alerts': 'Email me when a new dart comes out that fits me better',
  'signin.age': 'I am 16 or older',
  'signin.send': 'Send sign-in link',
  'signin.sent': 'Have a look in your email, your link is there. It works for twenty minutes.',
  'signin.expired':
    'This link no longer works, because it’s too old or has been used already. Feel free to ask for a new one.',
  'signin.error': 'That didn’t work. Please check that your email address is right.',
  'signin.privacy': 'See our privacy policy',

  'save.title': 'Shall we keep this fit for you?',
  'save.sub': 'Then it’s always there for you and you don’t have to measure your hand again.',
  'save.email': 'Email address',
  'save.name': 'Name for this fit',
  'save.name.ph': 'For example My new darts',
  'save.remember': 'Stay signed in on this browser',
  'save.go': 'Save fit',
  'save.later': 'Not now',
  'save.check': 'Your fit is saved. Just check your email and tap the link, so we know it’s your address.',
  'save.alerts': 'Email me when a dart comes out that fits me even better',
  'save.alerts.sub':
    'New darts come out all the time. You’ll only hear from us if one suits your hand better.',
  'save.check.alerts':
    'Your fit is saved and you’ll hear from us when a better dart comes along. Just check your email and tap the link, so we know it’s your address.',
  'save.done': 'Your fit is saved. On this phone or computer you’ll always find it under My fits.',
  'save.done.alerts':
    'Your fit is saved and you’ll hear from us when a better dart comes along. On this phone or computer you’ll find it under My fits.',
  'save.done.link':
    'Your fit is saved. At the bottom of the next page you can copy the link to it, so you can always find it again.',
  'me.local': 'These fits are only on this device.',
  'me.signin': 'Sign in for all your fits',
  'me.title': 'My fits',
  'me.empty':
    'You haven’t saved anything yet. Measure your hand and your darts will be waiting for you here.',
  'me.alerts': 'Email me when there’s a new dart that suits me better',
  'me.feedback': 'Feedback question after a purchase',
  'me.export': 'Download my data',
  'me.delete': 'Delete my account',
  'me.delete.confirm':
    'Are you sure? We’ll throw away all your fits and preferences right away, and we can’t undo that.',
  'me.signout': 'Sign out',

  'footer.guides': 'Guides',
  'footer.popular': 'Worth a read',
  'a11y.skip': 'Skip to content',
  'footer.disclosure':
    'If you buy through a link on this site, we sometimes earn a small commission. It doesn’t change which darts you get to see.',
  'footer.privacy': 'Privacy',
  'footer.method': 'How it works',
  'error.generic': 'That one’s on us. Give it another go, and it usually works.',
  'error.title': 'Something went wrong',
  'error.retry': 'Try again',
  'error.offline':
    'We can’t get your darts right now. Your connection has probably dropped, so please try again in a moment.',
  'nav.darts.short': 'Darts',
  'scan.status.tap_needed': 'We can’t see your card properly. Could you point out the corners yourself?',
  'scan.tap_count': '{n} of 4 corners',
  'scan.photo': 'Choose a photo',
  'scan.unavailable': 'No camera in this preview. Measure with a ruler.',
  'scan.photo.unreadable': 'We can’t get that photo open. Try another one, or take a new one.',
  'scan.photo.badcorners':
    'That can’t be quite right, because it would give your hand a very odd size. Tap the four corners of your card once more.',
  'scan.tap_back': 'Back to the camera',
  'r.setup.title': 'What goes on the back?',
  'r.setup.line.gift':
    'Add a {shaft} shaft and a {flight} flight. They cost next to nothing and break now and then, so a few spares are never wrong.',
  'r.setup.line':
    'Start with a {shaft} shaft and a {flight} flight. They cost next to nothing, so feel free to try something else too and see what it does to your throw.',
  'r.setup.short': 'short',
  'r.setup.inbetween': 'mid-length',
  'r.setup.medium': 'medium',
  'r.setup.slim': 'slim',
  'r.setup.standard': 'standard',
  'r.legend.this': 'this dart',
  'r.alts.title': 'These would suit you nicely too',
  'darts.title': 'All darts',
  'darts.check': 'We’re still checking this weight',
  'darts.search': 'Search brand or player',
  'manual.what': 'wrist → tip',
  'q.fingers.unit': '{n} fingers',
  'fit.title': 'Working out your dart',
  'fit.found': 'Match found',
  'fit.r.length': 'length',
  'fit.r.weight': 'weight',
  'fit.r.diameter': 'thickness',
  'fit.none': 'No match',
  'r.tiers': 'Price bracket',
  'r.tier.budget': 'Pub hero',
  'r.tier.standard': 'League night',
  'r.tier.premium': 'Pro edition',
  'r.tier.none': 'no match',
  'r.guide': 'guide price',
  'media.model': 'Model',
  'media.photo': 'Photo',
  'media.match': 'Model match',
  'r.overlap': 'like your ideal dart',
  'media.label': 'View',
  'media.alt': 'Product photo of {name}',
  'q.shop': 'Where do you usually buy your darts?',
  'q.shop.gift': 'Where are you buying the darts?',
  'q.shop.hint': 'That way we only show you shops that deliver to your door.',
  'q.shop.other': 'Another country…',
  'q.body': 'How tall are you?',
  'q.body.height': 'Height in cm',
  'q.body.why': 'The taller you are, the flatter you can throw. That tells us which weight suits you.',
  'q.body.range': 'Fill in a height between 130 and 220 cm.',
  'region.label': 'Country and language',
  'region.lang': 'Language',
  'region.note': 'Your country decides which shops we search.',
  'region.welcome': 'Where do you buy your darts?',
  'region.popular': 'Popular',
  'region.all': 'All countries',
  'region.search': 'Search a country',
  'start.gift': 'Buying darts as a present?',
  'r.alert.later': 'Not now, show my darts',
  'r.alert.check':
    'That’s sorted. We’ve also sent you an email with a link; tap it if you’d like us to keep your fit.',
  'r.alert.confirmed': 'Thank you, your fit is saved and you’ll hear from us when a better dart comes along.',
  'q.hand': 'What kind of hands do you have?',
  'q.hand.gift': 'What kind of hands does the player have?',
  'q.hand.hint': 'Look at your fingers next to your palm.',
  'q.hand.hint.gift': 'Not sure? Pick "Not sure".',
  'q.hand.slender': 'Long and slender',
  'q.hand.average': 'Average',
  'q.hand.stubby': 'Short and stubby',
  'q.hand.unsure': 'Not sure',
  'q.body.gift': 'How tall is the player?',
  'q.body.why.gift': 'You don’t need to know exactly. We only use it to estimate how big the hand is.',
  'q.hold.gift': 'Where does the player hold the dart?',
  'q.fingers.gift': 'How many fingers does the player throw with?',
  'q.throw.gift': "How does the player's dart fly?",
  'q.grip.gift': 'How much grip does the player like?',
  'q.grip.hint.gift': "Don't know? Leave it in the middle.",
  'share.title': 'Share your result',
  'share.sub': 'Show your friends which pro you compare to, and dare them to try it too.',
  'share.button': 'Share',
  'share.result': 'Share my result',
  'share.whatsapp': 'WhatsApp',
  'share.copy': 'Copy link',
  'share.copied': 'Link copied.',
  'share.card.like': 'I throw like',
  'share.card.mine': 'My dart',
  'share.card.ideal': 'My ideal dart',
  'share.card.cta': 'Which dart fits you? findyourdarts.com',
  'share.text.like': 'I throw like {pro}: my dart fits {pct}%. Which pro are you?',
  'share.text.mine': 'My dart is the {dart}: {pct}% match. Which dart fits you?',
  'share.text.gift': 'This dart fits me: the {dart}.',
  'share.gift.title': 'Send your result back',
  'share.gift.title.named': 'Send your result to {name}',
  'share.gift.sub':
    'Then they’ll know exactly which dart suits you. Only the dart goes along, not the measurements of your hand.',
  'shared.kicker': 'Shared result',
  'shared.like': 'Your friend throws like {pro}',
  'shared.title': 'Your friend’s dart',
  'shared.lead':
    'Your friend had their hand measured, and this dart suited them best. Would you like to know which one suits you?',
  'shared.gift.kicker': 'For your gift',
  'shared.gift.title': 'This dart fits the player',
  'shared.gift.lead':
    'The player has measured their hand and this is the dart that suits it best. You can order it right here.',
  'shared.you': 'Which dart fits you?',
  'gift.title': 'Buying darts as a present?',
  'gift.send.title': 'Want to know exactly?',
  'gift.send.sub':
    'Send them a link to measure for themselves, and you’ll get the best dart back. It does give away a little of what you’re up to.',
  'gift.send.make': 'Make the link',
  'gift.send.text': 'Hi! Could you have your hand measured here? Then I’ll know which dart suits you.',
  'gift.self.title': 'Keep it a surprise',
  'gift.self.sub':
    'Within a minute you know which darts sit right in their hand, and they won’t notice a thing.',
  'gift.self.go': 'Find the darts that fit them',
  'gift.banner':
    'Someone would love to know which dart suits you. Have your hand measured, and at the end you can send the result back.',
  'gift.banner.named':
    '{name} would love to know which dart suits you. Have your hand measured, and at the end you can send the result back.',
  'pm.open': 'See what you have in common',
  'pm.lead.exact': 'Of all the pros we know, {name} throws the dart that’s most like your ideal one.',
  'pm.lead.signature': 'Of all the pros we know, {name}’s dart is the most like your ideal one.',
  'pm.common': 'What do you have in common?',
  'pm.other.shape': 'Your darts aren’t quite the same shape.',
  'pm.same.shape': 'Your darts have the same shape.',
  'pm.same.weight': 'They weigh the same.',
  'pm.heavier': '{name}’s is a little heavier.',
  'pm.lighter': '{name}’s is a little lighter.',
  'pm.same.length': 'Your fingers have just as much room on it as on your own ideal dart.',
  'pm.longer': '{name}’s barrel is a bit longer, so there’s more room for your fingers on it.',
  'pm.shorter': '{name}’s barrel is a bit shorter, so your fingers sit closer together on it.',
  'pm.thicker': 'And it’s a little thicker, so there’s more to hold on to.',
  'pm.thinner': 'And it’s a little slimmer.',
  'pm.more': 'These pros come close too',
  'pm.guide': 'Read more about {name}’s dart',
  'pm.back': 'Back to your darts',
  'region.close': 'Close',
  'shelf.line': '{hold} It has {grip}.',
  'shelf.grip.1': 'a smooth barrel',
  'shelf.grip.2': 'a light grip',
  'shelf.grip.3': 'a nice medium grip',
  'shelf.grip.4': 'a firm grip',
  'shelf.grip.5': 'loads of grip',
  'shelf.hold.front': 'Lovely if you hold your dart near the front.',
  'shelf.hold.middle': 'Lovely if you hold your dart in the middle.',
  'shelf.hold.rear': 'Lovely if you hold your dart near the back.',
  'r.notes.title': 'Why it suits you',
  'r.note.len.same': 'Your fingers have just enough room on it.',
  'r.note.len.longer': 'It’s a bit longer than your ideal dart, so your fingers have all the room they want.',
  'r.note.len.shorter':
    'It’s a bit shorter than your ideal dart, so your fingers sit nice and close together.',
  'r.note.w.same': 'The weight is just right for how you throw.',
  'r.note.w.heavier': 'It’s a touch heavier than what we drew for you, so it feels nice and solid.',
  'r.note.w.lighter': 'It’s a touch lighter than what we drew for you, so it leaves your hand quickly.',
  'r.note.shape.same': 'And it’s the very shape we’d choose for the way you hold it.',
  'r.note.shape.diff':
    'The shape is slightly different from what we drew, so check that it feels right under your fingers.',
  'r.notes.title.gift': 'Why it suits the player',
  'r.note.len.same.gift': 'The player’s fingers have just enough room on it.',
  'r.note.len.longer.gift':
    'It’s a bit longer than the player’s ideal dart, so there’s all the room their fingers want.',
  'r.note.len.shorter.gift':
    'It’s a bit shorter than the player’s ideal dart, so their fingers sit nice and close together.',
  'r.note.w.same.gift': 'The weight is just right for the player’s throw.',
  'r.note.w.heavier.gift':
    'It’s a touch heavier than what we drew for the player, so it feels nice and solid.',
  'r.note.w.lighter.gift':
    'It’s a touch lighter than what we drew for the player, so it leaves the hand quickly.',
  'r.note.shape.same.gift': 'And it’s the very shape we’d choose for the way they hold it.',
  'r.note.shape.diff.gift':
    'The shape is slightly different from what we drew, but that needn’t be a problem.',
  'r.note.match': '{n}% match',
  'meta.title': 'DartFit: find steel-tip darts that feel right in your hand',
  'meta.desc':
    'In about a minute you know which steel-tip darts sit best in your hand, and which pro throws like you.',
};

const tables: Record<Lang, Partial<Record<Key, string>>> = { nl, en, de };
/** Every key a language has (for the test that keeps the three in step). */
export const keysOf = (l: Lang) => Object.keys(tables[l]) as Key[];

/** Languages offered in the picker, with their own names. */
export const LANGS: Array<{ id: Lang; name: string }> = [
  { id: 'nl', name: 'Nederlands' },
  { id: 'en', name: 'English' },
  { id: 'de', name: 'Deutsch' },
];

const isLang = (x: string | null): x is Lang => x === 'nl' || x === 'en' || x === 'de';

let lang: Lang = (() => {
  // A guide page links into the app with its own language (`/#/scan?lang=nl`): that wins, and sticks.
  const fromLink = new URLSearchParams(location.hash.split('?')[1] ?? '').get('lang');
  if (isLang(fromLink)) {
    try {
      localStorage.setItem('df_lang', fromLink);
    } catch {
      /* storage unavailable */
    }
    return fromLink;
  }
  try {
    const saved = localStorage.getItem('df_lang');
    if (isLang(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  const nav = navigator.language.toLowerCase();
  return nav.startsWith('nl') ? 'nl' : nav.startsWith('de') ? 'de' : 'en';
})();

export const getLang = () => lang;
/** Title and description follow the language (the static shell is English, the x-default). */
function applyMeta() {
  document.documentElement.lang = lang;
  document.title = t('meta.title');
  const skip = document.querySelector('.skip');
  if (skip) skip.textContent = t('a11y.skip');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.desc'));
}
export function setLang(l: Lang) {
  lang = l;
  applyMeta();
  try {
    localStorage.setItem('df_lang', l);
  } catch {
    /* ignore */
  }
}
export function t(key: Key, vars: Record<string, string | number> = {}): string {
  const s = tables[lang][key] ?? en[key] ?? nl[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

/** Locale number: 6,5 in Dutch, 6.5 in English. */
export function date(iso: string): string {
  return formatDate(iso, lang);
}
export function num(n: number, digits = 1): string {
  return formatNum(n, digits, lang);
}
export function range([a, b]: [number, number], unit: string, digits = 1): string {
  return a === b ? `${num(a, digits)} ${unit}` : `${num(a, digits)}–${num(b, digits)} ${unit}`;
}
applyMeta();
export type { Key };
