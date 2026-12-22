/**
 * Scan calibration: per dimension, the line from what the hand model measures to what a ruler gives.
 * Until `npm run calibrate -- calibration.csv --write` rewrites this file from real hands (gate G1: at
 * least 10 hands, median error ≤ 3 mm on hand length and knuckle width), it holds the factors that
 * bring a typical scan to the reference hand (config.landmarks), so `calibrated` stays false.
 */
import { config } from './config.js';
import type { Calibration, DimKey } from './measure.js';

const factor = (k: DimKey) => ({ a: config.landmarks[k], b: 0 });

export const calibration: Calibration = {
  calibrated: false,
  n: 0,
  dims: {
    handLength: factor('handLength'),
    palmWidth: factor('palmWidth'),
    indexLength: factor('indexLength'),
    middleLength: factor('middleLength'),
    thumbIndexSpan: factor('thumbIndexSpan'),
  },
};
