/**
 * Every number the engine uses lives here, and every number has a provenance entry below.
 *   sourced   — taken from a cited source
 *   heuristic — an expert rule of thumb; a starting point to be tuned
 *   tuned     — fitted from user feedback (none yet at launch)
 * A unit test fails if a numeric leaf has no provenance entry.
 */
export const ENGINE_VERSION = '3.8.1';

export const config = {
  reference: {
    // Ruler sizes: wrist crease to fingertip, finger from its crease, width across the knuckles.
    handLength: { mu: 185, sigma: 12 },
    middleLength: { mu: 85, sigma: 7 },
    indexLength: { mu: 78 },
    palmWidth: { mu: 78, sigma: 6 },
    tierZ: { small: -0.75, large: 0.75 },
  },
  // The hand model marks joints, not skin: from knuckle joint to knuckle joint is narrower than a palm,
  // and a finger starts inside it. These factors turn its distances into ruler sizes, so a scan can be
  // compared with the reference hand. `scripts/calibrate.ts` replaces them with lines fitted to hands
  // that were measured with a ruler too.
  landmarks: {
    handLength: 1,
    palmWidth: 1.13,
    indexLength: 0.89,
    middleLength: 0.89,
    thumbIndexSpan: 1,
    // Without a card the hand is often held at an angle, which shortens the fingers in the picture:
    // the share of an unusual proportion that is taken as real.
    freeTrust: 0.5,
    // And the fingers look a little wider for the hand's length than they are.
    fingerFree: 0.96,
  },
  weight: {
    steel: { mu: 22, sigma: 2, min: 14, max: 32 },
    soft: { mu: 18, sigma: 1.5, min: 14, max: 22 },
    currentSigma: 1,
    feelShift: 2,
    throwShift: { flat: 0.75, arc: -0.75, unsure: 0 },
    handPerZ: 0.6,
    handCap: 1.2,
    missingHandSigma: 0.6,
    bandMinHalf: 1,
    bandSigmaFactor: 0.67,
  },
  length: {
    byFingers: { 2: 44, 3: 48, 4: 52 },
    sigma: 3,
    fingerPerZ: 1.5,
    fingerCap: 4,
    hold: { front: -1.5, middle: 0, rear: 2 },
    currentSigma: 2,
    missingHandSigma: 1.5,
    coverShare: 0.4,
    feelStep: 4,
    feelSigma: 2.5,
    min: 36,
    max: 60,
    bandMinHalf: 2,
    bandSigmaFactor: 0.67,
  },
  diameter: {
    chosen: { slim: 6.3, standard: 6.8, chunky: 7.4 },
    chosenSigma: 0.3,
    autoMu: 6.8,
    // Barrel thickness follows finger thickness: twice as thick a finger, 2^0.85 as thick a barrel.
    perFinger: 0.85,
    fingerCap: 1.1,
    autoSigma: 0.25,
    currentSigma: 0.25,
    feelStep: 0.5,
    min: 5.6,
    max: 8.5,
    bandMinHalf: 0.25,
    bandSigmaFactor: 0.67,
  },
  grip: {
    moisture: { dry: 0.5, normal: 0, sweaty: 1 },
    sigma: 0.75,
    currentSigma: 0.5,
    feelStep: 1,
    min: 1,
    max: 5,
    bandMinHalf: 0.5,
    bandSigmaFactor: 0.67,
  },
  balance: {
    front: { front: 0.7, centre: 0.25, rear: 0.05 },
    middle: { front: 0.25, centre: 0.6, rear: 0.15 },
    rear: { front: 0.05, centre: 0.35, rear: 0.6 },
    flatFrontNudge: 0.1,
    currentNudge: 0.15,
    cogFrac: { front: 0.45, centre: 0.5, rear: 0.55 },
  },
  shape: {
    front: { torpedo: 0.4, tapered: 0.25, bomb: 0.2, straight: 0.1, scalloped: 0.05 },
    centre: { straight: 0.5, scalloped: 0.15, tapered: 0.15, bomb: 0.1, torpedo: 0.1 },
    rear: { tapered: 0.45, straight: 0.3, bomb: 0.1, torpedo: 0.1, scalloped: 0.05 },
  },
  // Hand proportions → barrel shape. Short, broad fingers and a compact grip want one clear fat
  // point (bomb, torpedo); long fingers spread along the barrel want it straight.
  handShape: {
    // Middle finger / knuckle width of the reference hand (85 / 78 mm) and its spread between people.
    ratioRef: 1.09,
    ratioCv: 0.075,
    zClamp: 2,
    // Per z of stubbiness (positive = shorter fingers for the palm).
    stubby: { bomb: 0.08, torpedo: 0.04, straight: -0.08, scalloped: -0.02, tapered: -0.03 },
    // Share of the barrel the fingers cover: below mid is compact, above is long.
    spreadMid: 0.76,
    spreadHalf: 0.12,
    compact: { bomb: 0.12, torpedo: 0.08, straight: -0.12, scalloped: -0.03, tapered: -0.05 },
    long: { straight: 0.1, scalloped: 0.05, bomb: -0.08, torpedo: -0.04, tapered: -0.03 },
    floor: 0.01,
    // Solver: how hard the ideal barrel leans towards the preferred shape's profile, and how far the
    // diameter may move for it (a bomb is fatter in the middle at the same weight).
    solverPull: 5,
    diameterFlex: { down: 0.3, up: 0.7 },
    diameterSigma: 0.35,
  },
  // Hand type picked in words (no scan): how many SD of finger-to-palm proportion it stands for.
  // Half of it shortens or lengthens the fingers, half widens or narrows the palm.
  handType: { slender: -1.5, stubby: 1.5 },
  physics: {
    // Alloy density in g/cm³.
    density: { w50: 11.6, w80: 15.2, w85: 16.05, w90: 17.05, w925: 17.5, w95: 18.05, w97: 18.55, brass: 8.5 },
    bore: { frontDiaMm: 2.3, frontDepthMm: 11, rearDiaMm: 3.9, rearDepthMm: 9 },
    // Share of metal left after grip machining. Calibrated on the catalogue: see calibrateMachining().
    machiningFactor: 0.876,
    // Cheaper alloys are cut less deep and drilled less far, so more of the metal is left.
    machiningCheap: { w80: 1, w85: 0.96 },
    // Deeper grip machining removes more metal: k × (1 − gripSlope × (grip − 3)).
    gripSlope: 0.03,
    shapes: {
      endRatio: 0.75,
      straight: { front: 0.06, rear: 0.06 },
      torpedo: { front: 0.15, rear: 0.45 },
      tapered: { front: 0.04, rear: 0.55 },
      bomb: { front: 0.35, rear: 0.4 },
      scallopWaist: 0.08,
      lightest: { front: 0.4, rear: 0.55, end: 0.55 },
      solver: { min: 0.04, max: 0.8, step: 0.02 },
    },
    // A target needs 95% tungsten when that makes it buildable at a fit cost this much lower.
    upgradeGain: 1,
    lengthGives: 0.5,
    standardTungsten: 90,
    premiumTungsten: 95,
    grid: { lengthStep: 0.5, diameterStep: 0.05 },
    // Listed/model weight ratios outside this range are flagged for a listing re-check.
    specCheck: [0.78, 1.25],
  },
  gripZone: {
    start: { front: 0.08, middle: 0.5, rear: 0.92 },
  },
  // How thick each finger is: see fingers in hold.ts.
  fingers: {
    // Width at the last joint (the thumb's only one) on the reference hand, mm.
    breadthMm: { thumb: 22, index: 18.45, middle: 18.2, ring: 16.9 },
    // How far people's fingers lie from what their palm says, and how far a scan is off, as shares.
    cv: 0.07,
    cardCv: 0.05,
    freeCv: 0.065,
    // How far apart fingers are on hands of one length: for telling someone how theirs compare.
    lengthCv: 0.084,
    // How much of one finger's own difference from its neighbours is believed.
    own: 0.5,
    // Fingers of one hand may be this far apart (half of it, a share) before the reading is doubted.
    apart: 0.05,
    range: [0.7, 1.45],
    // The part of that width that lies on the barrel: a fingertip is narrower than its joint.
    tipShare: 0.88,
  },
  // The whole hand holding the whole dart: see hold.ts.
  hold: {
    // The part of a fingertip that lies on the metal, half its length along the barrel.
    padHalfMm: 4,
    // How much of a usual barrel is cut: there it feels as grippy as the shops say.
    usualCut: 0.9,
    // What is on a dart besides the barrel.
    parts: {
      pointOutMm: 32,
      pointOutG: 0.8,
      pointMiddle: 0.42,
      pointInMm: 11,
      pointInG: 0.35,
      shaftGPerMm: 0.027,
      flightG: 0.7,
      flightLongMm: 37,
      flightBackMm: 10,
    },
    throw: { speedMs: 6.3, radiusM: 0.6, releaseMs: 2.4, padMm: 1.5 },
  },
  setup: {
    shaft: { flat: 'short', unsure: 'inbetween', arc: 'medium' },
    shaftMm: { short: [28, 35], inbetween: [35, 41], medium: [41, 48] },
    flight: { flat: 'slim', unsure: 'standard', arc: 'standard' },
    lightDartG: 20,
    heavyDartG: 24,
    pointMm: { standard: [30, 32], long: [35, 41] },
  },
  body: {
    // Anthropometry.
    handPerHeight: 0.1075,
    handFromHeightSigma: 8,
    mismatchSigmas: 3,
    forearmPerHeight: 0.146,
    eyeBelowTopCm: 12,
    // Throw geometry (metres, m/s², rad/s).
    bullHeightM: 1.73,
    ocheM: 2.37,
    reachM: 0.45,
    gravity: 9.81,
    elbowOmega: 18.2,
    reference: { heightCm: 178 },
    angleSpanDeg: 7,
    styleThreshold: 0.35,
    limits: { heightCm: [130, 220], forearmCm: [18, 36] },
  },
  confidence: {
    base: 0.35,
    heightKnown: 0.05,
    handMeasured: 0.25,
    lowSpread: 0.15,
    lowSpreadMm: 2,
    calibrated: 0.1,
    currentDart: 0.25,
    high: 0.75,
    medium: 0.5,
  },
  match: {
    tolerance: { weight: 0.75, length: 2, diameter: 0.25, grip: 0.75, wobble: 60, over: 3 },
    weights: { weight: 3, length: 2, diameter: 1.5, grip: 1, balance: 1, hold: 0.5, shape: 0.5 },
    // Too thin is worse than too thick: how many times a miss counts either way.
    thickness: { thin: 1.3, thick: 0.7 },
    unknownGripAssumed: 3,
    unknownSurcharge: 0.25,
    unknownBalanceP: 0.33,
    // No photo: nobody has seen what lies under the fingers.
    unseenSurcharge: 0.66,
    minP: 0.02,
    quality: { excellent: 2, good: 5, fair: 10 },
    nearFactor: 1.5,
    valueSlack: 2.5,
    branchOutSlack: 6,
    strongTerm: 0.5,
    // Cost → 0–100% for display: 100·exp(−cost / displayScale). Excellent (cost ≤ 2) ≈ 85–100%.
    displayScale: 12,
  },
} as const;

type P = 'sourced' | 'heuristic' | 'tuned';
interface Prov {
  p: P;
  note: string;
}

/** Provenance by config path prefix. The longest matching prefix wins. */
export const provenance: Record<string, Prov> = {
  'reference.handLength': {
    p: 'heuristic',
    note: 'Approximate adult mixed-population length from the wrist to the tip of the middle finger; replace after calibration.',
  },
  'reference.middleLength': {
    p: 'heuristic',
    note: 'Approximate length of the middle finger from its crease to the tip, for a 185 mm hand; replace after calibration.',
  },
  'reference.indexLength': {
    p: 'heuristic',
    note: 'Approximate length of the index finger from its crease to the tip, for a 185 mm hand; shown, not used for the fit.',
  },
  'reference.palmWidth': {
    p: 'heuristic',
    note: 'Approximate width across the four knuckles, for a 185 mm hand; replace after calibration.',
  },
  landmarks: {
    p: 'tuned',
    note: 'Medians of 77 anonymous scans of about 29 hands (Nov–Dec 2026, engine 3.4.0): palm 0.373, index finger 0.475 and middle finger 0.514 of the hand length, with and without a card alike. The factors bring that typical hand to the reference proportions (78, 78 and 85 on 185 mm); before, every scan read as extremely slender. Replace after gate G1 (10 hands measured with a ruler).',
  },
  'landmarks.fingerFree': {
    p: 'tuned',
    note: 'Rendered hands held up at 0.32 to 0.55 m with fingers of known thickness: read 4.8% and, on fresh ones, 3.6% too wide for the hand length (scripts/scan-bench, `fingers`, 23 Dec 2026).',
  },
  'landmarks.freeTrust': {
    p: 'tuned',
    note: 'Same scans: without a card two scans of one hand differ by ±7.7% in finger-to-palm proportion (±1.3% with a card), about as much as hands differ from each other (±7.8%). So half of a deviation is taken as real.',
  },
  'reference.tierZ': { p: 'heuristic', note: 'Roughly the bottom and top 23% of hands.' },
  'body.handPerHeight': {
    p: 'sourced',
    note: 'Hand length / stature: men 18.48/170.24 cm = 0.1086, women 16.86/159.01 cm = 0.1060 (bioRxiv 10.1101/2025.06.03.657765, n=195); midpoint.',
  },
  'body.handFromHeightSigma': {
    p: 'sourced',
    note: 'Same study: hand-length SD ≈ 1.0 cm, stature SEE from hand 4.4 cm vs stature SD 5.8 cm → r ≈ 0.65 → residual ≈ 7.6 mm.',
  },
  'body.mismatchSigmas': {
    p: 'heuristic',
    note: 'A scan more than 3 spreads from the height estimate is worth re-measuring.',
  },
  'body.forearmPerHeight': {
    p: 'heuristic',
    note: 'Classic segment proportion (forearm ≈ 0.146 × stature, Drillis & Contini); used only when no forearm is entered.',
  },
  'body.eyeBelowTopCm': {
    p: 'heuristic',
    note: 'Darts are released near eye level; adult eye height ≈ stature − 12 cm.',
  },
  'body.bullHeightM': {
    p: 'sourced',
    note: 'Bullseye centre 1.73 m above the floor (WDF/PDC rules; Smeets et al. 2002).',
  },
  'body.ocheM': {
    p: 'sourced',
    note: 'Throw line 2.37 m from the board face (WDF/PDC rules; Smeets et al. 2002).',
  },
  'body.reachM': {
    p: 'heuristic',
    note: 'Lean plus arm extension puts the release point about 0.45 m in front of the oche.',
  },
  'body.gravity': { p: 'sourced', note: 'Standard gravity.' },
  'body.elbowOmega': {
    p: 'sourced',
    note: 'Hand speed at release 5.8–6.7 m/s (Smeets et al. 2002, Exp Brain Res; model 6.5 m/s) over the reference lever (forearm + half hand ≈ 0.36 m) → 18.2 rad/s. Gives a 15.5° launch for the reference build, inside the 13–18° measured in professionals (arXiv 2604.01130).',
  },
  'body.reference': {
    p: 'heuristic',
    note: 'Reference adult player 1.78 m; flatness is relative to this build.',
  },
  'body.angleSpanDeg': {
    p: 'heuristic',
    note: '±7° launch angle from the reference counts as clearly flat / clearly arced.',
  },
  'body.styleThreshold': {
    p: 'heuristic',
    note: 'Geometry only decides the style when it leans clearly one way.',
  },
  'body.limits': { p: 'heuristic', note: 'Accepted input ranges for adults.' },
  'confidence.heightKnown': {
    p: 'heuristic',
    note: 'Height adds a little: hand-size estimate and release geometry.',
  },
  'weight.steel.mu': {
    p: 'sourced',
    note: 'PDC world top 4 (11 Oct 2026) throw 21–23 g: Littler 23, Humphries 22, Van Veen 21, Price 23.',
  },
  'weight.steel.sigma': { p: 'heuristic', note: 'Most adult steel-tip players use 20–26 g.' },
  'weight.steel.min': { p: 'heuristic', note: 'Lightest steel barrels commonly sold.' },
  'weight.steel.max': { p: 'heuristic', note: 'Heaviest steel barrels commonly sold.' },
  'weight.soft': { p: 'heuristic', note: 'Soft-tip machines and leagues usually cap around 20–22 g.' },
  'weight.currentSigma': { p: 'heuristic', note: 'A dart you already throw is strong evidence.' },
  'weight.feelShift': { p: 'heuristic', note: 'Fitters typically move 2 g when a dart feels wrong.' },
  'weight.throwShift': {
    p: 'heuristic',
    note: 'Flat, fast throwers tend to prefer heavier; lobbers lighter.',
  },
  'weight.handPerZ': { p: 'heuristic', note: 'Small effect of hand size on comfortable mass.' },
  'weight.handCap': { p: 'heuristic', note: 'Hand size never moves weight more than ±1.2 g.' },
  'weight.missingHandSigma': { p: 'heuristic', note: 'Extra uncertainty when the hand was not measured.' },
  'weight.band': { p: 'heuristic', note: 'Band ≈ 50% interval, at least ±1 g.' },
  'length.byFingers': { p: 'heuristic', note: 'More fingers on the barrel need more barrel.' },
  'length.sigma': { p: 'heuristic', note: 'Spread of barrel lengths for one grip type.' },
  'length.fingerPerZ': { p: 'heuristic', note: 'Longer fingers reach further along the barrel.' },
  'length.fingerCap': { p: 'heuristic', note: 'The hand never moves length more than ±4 mm.' },
  'length.hold': {
    p: 'heuristic',
    note: 'Rear grippers need barrel behind the fingers; front grippers less.',
  },
  'length.currentSigma': { p: 'heuristic', note: 'Current barrel length is strong evidence.' },
  'length.missingHandSigma': { p: 'heuristic', note: 'Extra uncertainty without a hand scan.' },
  'length.coverShare': {
    p: 'heuristic',
    note: 'Of the extra room thicker fingers take up on the barrel, this share comes back in its length. As much as the old rule (1 mm per SD of palm) for three fingers.',
  },
  'length.feelStep': { p: 'heuristic', note: 'Too short / too long moves about 4 mm.' },
  'length.feelSigma': { p: 'heuristic', note: 'Length feel is softer evidence than a listed length.' },
  'length.min': { p: 'heuristic', note: 'Shortest common barrels.' },
  'length.max': { p: 'heuristic', note: 'Longest common barrels.' },
  'length.band': { p: 'heuristic', note: 'Band ≈ 50% interval, at least ±2 mm.' },
  'diameter.chosen': {
    p: 'heuristic',
    note: 'Retail slim/standard/chunky ranges; Littler G1 is 6.5 mm (Sky Sports, 2025).',
  },
  'diameter.chosenSigma': { p: 'heuristic', note: 'Stated thickness preference is strong evidence.' },
  'diameter.autoMu': { p: 'heuristic', note: 'Standard barrel thickness when nothing else is known.' },
  'diameter.perFinger': {
    p: 'heuristic',
    note: 'A thinner handle takes more pinch force: 7 mm a third more than 10 mm, 8.5 mm 13% more (Dong et al. 2006, dental tools, average hands). The same effort for a thicker finger asks for a barrel thicker by the same share; a bit less, as barrels run from 6 to 8.5 mm. Together as strong as the old rules for hand length and knuckles.',
  },
  'diameter.fingerCap': { p: 'heuristic', note: 'Fingers never move the thickness more than this, mm.' },
  'diameter.autoSigma': {
    p: 'heuristic',
    note: 'Taste, on top of what is not known about the fingers: with both 0.47 mm from the hand alone, 0.38 with a scan and 0.35 with a card.',
  },
  'diameter.currentSigma': { p: 'heuristic', note: 'Thickness of a dart you know is strong evidence.' },
  'diameter.feelStep': { p: 'heuristic', note: 'Too thin / too thick moves about 0.5 mm.' },
  'diameter.min': { p: 'heuristic', note: 'Thinnest common barrels.' },
  'diameter.max': { p: 'heuristic', note: 'Thickest common barrels.' },
  'diameter.band': { p: 'heuristic', note: 'Band ≈ 50% interval.' },
  'grip.moisture': {
    p: 'heuristic',
    note: 'Sweaty hands need one step more grip; very dry skin also slips on metal, so half a step.',
  },
  'grip.currentSigma': { p: 'heuristic', note: 'A grip you already know is strong evidence.' },
  'grip.feelStep': { p: 'heuristic', note: 'Too smooth / too sharp moves one step on the 1–5 scale.' },
  'grip.sigma': { p: 'heuristic', note: 'People rarely distinguish grip steps closer than this.' },
  'grip.min': { p: 'sourced', note: 'Retail grip-intensity scale runs 1–5 (A-Z Darts listings).' },
  'grip.max': { p: 'sourced', note: 'Retail grip-intensity scale runs 1–5 (A-Z Darts listings).' },
  'grip.band': { p: 'heuristic', note: 'Band ≈ 50% interval.' },
  'balance.front': { p: 'heuristic', note: 'Front grippers usually prefer front-loaded barrels.' },
  'balance.middle': { p: 'heuristic', note: 'Middle grippers usually prefer centre balance.' },
  'balance.rear': { p: 'heuristic', note: 'Rear grippers usually prefer rear or centre balance.' },
  'balance.currentNudge': { p: 'heuristic', note: 'A dart that feels right pulls balance towards its own.' },
  'balance.cogFrac': {
    p: 'heuristic',
    note: 'Centre of gravity targets for front, centre and rear balance.',
  },
  'balance.flatFrontNudge': { p: 'heuristic', note: 'Flat throwers lean slightly towards front weight.' },
  'physics.density': {
    p: 'sourced',
    note: 'ASTM B777 tungsten heavy alloy classes 1–4 (90, 92.5, 95, 97% W), class midpoints; 50/80/85% from the rule of mixtures (tungsten 19.25, binder 8.3); brass ≈ 8.5.',
  },
  'physics.bore': {
    p: 'heuristic',
    note: 'Fixed steel point hole and 2BA thread (4.7 mm major, ≈3.9 mm minor) depths.',
  },
  'physics.machiningFactor': {
    p: 'tuned',
    note: 'Median listed/solid mass ratio over 34 catalogue straight barrels (20 Oct 2026); interquartile spread ±7%.',
  },
  'physics.machiningCheap': {
    p: 'tuned',
    note: 'Median listed/solid mass ratio over the catalogue: 0.96 for 50 straight 85% barrels and 1.02 (capped at solid) for 16 of 80% (23 Dec 2026), against 0.88 for 115 of 90%. Between classes it is interpolated.',
  },
  'physics.gripSlope': {
    p: 'heuristic',
    note: 'Catalogue calibration suggests up to 0.07 per grip step but gains little; 0.03 is used to avoid overfitting.',
  },
  'physics.shapes': { p: 'heuristic', note: 'Taper lengths that reproduce each shop shape class.' },
  'handShape.ratioRef': {
    p: 'sourced',
    note: 'Derived from reference.middleLength.mu / reference.palmWidth.mu (85 / 78).',
  },
  'handShape.ratioCv': {
    p: 'tuned',
    note: 'Finger-to-palm proportion between 12 hands scanned with a card (Nov–Dec 2026): 7.8% (middle half / 1.349), of which 1.3% is the scan itself.',
  },
  'handShape.zClamp': { p: 'heuristic', note: 'Proportions beyond 2 SD are treated as 2 SD.' },
  'handShape.stubby': {
    p: 'heuristic',
    note: 'Fitting advice: short, thick fingers grip a fat point (bomb/torpedo) more easily than a long straight barrel.',
  },
  'handShape.spreadMid': {
    p: 'heuristic',
    note: 'Two fingers cover about 40% of a barrel, three 60% and four 85% (finger widths of the 3D hand, engine 3.6); set so that a usual hand leans as it did before.',
  },
  'handShape.spreadHalf': {
    p: 'heuristic',
    note: 'Grip spread range that maps to fully compact or fully long.',
  },
  'handShape.compact': {
    p: 'heuristic',
    note: 'A compact grip wants one clear grip point: bomb or torpedo.',
  },
  'handShape.long': {
    p: 'heuristic',
    note: 'Four fingers spread along the barrel suit straight or scalloped.',
  },
  'handShape.floor': { p: 'heuristic', note: 'No shape drops to zero.' },
  'handType.slender': {
    p: 'heuristic',
    note: '"Long and slender" read as 1.5 SD longer fingers for the palm (about the 93rd percentile). Words are vague, so not further.',
  },
  'handType.stubby': {
    p: 'heuristic',
    note: '"Short and stubby" read as 1.5 SD shorter fingers for the palm, mirror of slender.',
  },
  'handShape.solverPull': {
    p: 'heuristic',
    note: 'Weight of the preferred-shape profile in the ideal-barrel solver, against mass and balance.',
  },
  'handShape.diameterFlex': {
    p: 'heuristic',
    note: 'How far the ideal diameter may move from the fitted one to make the preferred shape at the target weight.',
  },
  'handShape.diameterSigma': { p: 'heuristic', note: 'Cost scale for moving the diameter.' },
  'physics.lengthGives': {
    p: 'heuristic',
    note: 'Where weight, length and thickness can’t go together, length gives way half as easily as its spread says: every finger that holds the dart has to fit on it.',
  },
  'physics.upgradeGain': { p: 'heuristic', note: 'Recommend 95% tungsten only when it clearly helps.' },
  'physics.standardTungsten': { p: 'heuristic', note: 'Most barrels are 90% tungsten.' },
  'physics.premiumTungsten': { p: 'heuristic', note: 'The common premium alloy.' },
  'physics.specCheck': {
    p: 'heuristic',
    note: 'About three times the catalogue spread of the listed/model ratio.',
  },
  'physics.grid': { p: 'heuristic', note: 'Resolution of the feasibility search.' },
  gripZone: { p: 'heuristic', note: 'Where along the barrel people say they hold it.' },
  'fingers.breadthMm': {
    p: 'sourced',
    note: 'Joint breadths of 1,003 men and 1,304 women (Greiner 1991, Hand Anthropometry of U.S. Army Personnel): last joint index 20.1 / 17.3, middle 19.8 / 17.1, ring 18.5 / 15.8, thumb 24.0 / 20.6 mm; the middle of both, on a hand of 185 mm.',
  },
  'fingers.cv': {
    p: 'sourced',
    note: 'Same survey: over men and women together finger breadth goes up in step with hand breadth, and 1.3 mm (7%) is left unexplained. Within one sex hand breadth explains only 14 to 21% of it.',
  },
  'fingers.lengthCv': {
    p: 'sourced',
    note: 'Same survey, both sexes together: hand length explains about a third of the spread in finger breadth, which is 1.95 mm on 18.7.',
  },
  'fingers.cardCv': {
    p: 'heuristic',
    note: 'On rendered hands of known thickness one picture is off by ±5% with a card (scripts/scan-bench, `fingers`). Real skin has yet to show (gate G1).',
  },
  'fingers.freeCv': {
    p: 'heuristic',
    note: 'The same without a card, where it is measured against the length of the hand: one picture ±8%, the middle of eighteen somewhat less.',
  },
  'fingers.own': {
    p: 'heuristic',
    note: 'Two fingers of one hand differ about as much as they are misread.',
  },
  'fingers.apart': {
    p: 'heuristic',
    note: 'Joints of one hand are alike: breadths correlate at 0.7 to 0.8 (Greiner 1991).',
  },
  'fingers.range': { p: 'heuristic', note: 'Thinner or thicker than this is a bad reading, not a finger.' },
  'fingers.tipShare': {
    p: 'sourced',
    note: 'Fingertips of 18 mm (men) and 15 mm (women) wide (PMC10872733) against joints of 20.1 and 17.3 mm (Greiner 1991).',
  },
  'hold.padHalfMm': {
    p: 'sourced',
    note: 'Measured on the 3D hand: a thumb lies on 8 to 9 mm of barrel, a finger on 6 (apps/web/src/hand/mesh.ts, 0.9 mm pressed in).',
  },
  'hold.usualCut': {
    p: 'tuned',
    note: 'Median share of grooves under three fingers in the middle, over the 160 barrels in our photos (23 Dec 2026).',
  },
  'hold.parts': {
    p: 'heuristic',
    note: 'A steel point of 2.3 mm, 32 mm of it outside the barrel and 11 mm in it (7.85 g/cm³); a flight of 26 cm² in two layers of 0.1 mm PET.',
  },
  'hold.parts.shaftGPerMm': {
    p: 'sourced',
    note: 'Nylon shafts weighed by players: 0.9–1.0 g at 35 mm, 1.1–1.2 g at 41 mm, 1.2–1.4 g at 48 mm (dartsnutz.net, thread 41778).',
  },
  'hold.throw': {
    p: 'sourced',
    note: 'Hand speed at release 5.8–6.7 m/s on an arc of 0.5–0.7 m radius (Smeets et al. 2002, Exp Brain Res), middle of both: about 7 g.',
  },
  'hold.throw.releaseMs': {
    p: 'heuristic',
    note: 'Skilled players vary 2.4 ms in when they let go (PMC3922883); taken as how far apart the fingers let go.',
  },
  'hold.throw.padMm': {
    p: 'heuristic',
    note: 'How far the middle of the push wanders within one fingertip.',
  },
  setup: {
    p: 'heuristic',
    note: 'Common fitting advice: harder, flatter throws suit shorter shafts and smaller flights; lofted throws longer shafts and standard flights.',
  },
  'shape.front': { p: 'heuristic', note: 'Front weight comes from torpedo or front-tapered barrels.' },
  'shape.centre': { p: 'heuristic', note: 'Centre balance usually means a straight barrel.' },
  'shape.rear': { p: 'heuristic', note: 'Rear weight comes from rear-tapered barrels.' },
  confidence: { p: 'heuristic', note: 'How much each kind of evidence narrows the fit.' },
  'match.tolerance': { p: 'heuristic', note: 'Differences a player is unlikely to feel.' },
  'match.weights.hold': {
    p: 'heuristic',
    note: 'How steadily a dart leaves this grip comes on top of the listed balance: makers also move weight inside the barrel, where a photo cannot see it.',
  },
  'match.weights': { p: 'heuristic', note: 'Weight matters most, then length; shape least.' },
  'match.tolerance.wobble': {
    p: 'heuristic',
    note: 'Extra turn at release, degrees per second, that counts as one step worse. Darts differ by about this much in the same grip.',
  },
  'match.tolerance.over': { p: 'heuristic', note: 'A finger 3 mm off the barrel counts as one step worse.' },
  'match.thickness': {
    p: 'heuristic',
    note: 'Handles thinner than the hand wants take more pinch force (a third more at 7 mm than at 10), thicker ones neither more nor less (Dong et al. 2006). For a dart thicker does cost something: less room beside it on the board.',
  },
  'match.unknownGripAssumed': { p: 'heuristic', note: 'Most listed barrels are grip 3 (catalogue median).' },
  'match.unknownSurcharge': { p: 'heuristic', note: 'Penalty for a value the listing does not give.' },
  'match.unseenSurcharge': {
    p: 'tuned',
    note: 'What looking at the photo costs a dart that seemed right without it: median over the 8 best darts of 600 made-up players (23 Dec 2026).',
  },
  'match.unknownBalanceP': { p: 'heuristic', note: 'Unknown balance treated as a 1-in-3 guess.' },
  'match.minP': { p: 'heuristic', note: 'Floor so one mismatch never dominates.' },
  'match.quality': { p: 'heuristic', note: 'Cost thresholds for the quality label.' },
  'match.nearFactor': {
    p: 'heuristic',
    note: 'Outside the band but within 1.5× its half-width counts as near.',
  },
  'match.displayScale': {
    p: 'heuristic',
    note: 'Maps the quality bands to readable percentages: excellent ≈ 85–100, good ≈ 66–85, fair ≈ 43–66.',
  },
  'match.valueSlack': { p: 'heuristic', note: 'A value pick may cost this much more fit than the best.' },
  'match.branchOutSlack': { p: 'heuristic', note: 'A branch-out pick may cost this much more fit.' },
  'match.strongTerm': { p: 'heuristic', note: 'Terms above this are reported as compromises.' },
};

export function provenanceOf(path: string): Prov | undefined {
  let best: string | undefined;
  for (const key of Object.keys(provenance)) {
    if ((path === key || path.startsWith(key + '.')) && (!best || key.length > best.length)) best = key;
  }
  if (!best) {
    // band keys: 'weight.bandMinHalf' etc. map to 'weight.band'
    const m = path.match(/^(\w+)\.band/);
    if (m && provenance[`${m[1]}.band`]) return provenance[`${m[1]}.band`];
    return undefined;
  }
  return provenance[best];
}

export function numericLeaves(obj: unknown, prefix = ''): string[] {
  if (typeof obj === 'number') return [prefix];
  if (obj && typeof obj === 'object') {
    return Object.entries(obj).flatMap(([k, v]) => numericLeaves(v, prefix ? `${prefix}.${k}` : k));
  }
  return [];
}

export type EngineConfig = typeof config;
