import type { Shape, Variant } from '@dartfit/engine';
import { t, type Key } from '../i18n';

export const shapeName = (s: Shape | null) => (s ? t(`r.shape.${s}`) : t('r.unknown'));
export const balanceName = (b: string | null) => (b ? t(`r.balance.${b}` as Key) : t('r.unknown'));
export const dartName = (v: Pick<Variant, 'brand' | 'model'>) => `${v.brand} ${v.model}`;
