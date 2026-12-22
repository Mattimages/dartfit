import type { Variant } from '@dartfit/engine';

export const dartName = (v: Pick<Variant, 'brand' | 'model'>) => `${v.brand} ${v.model}`;
