// @vitest-environment happy-dom
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { keysOf } from '../src/i18n';

const SRC = join(__dirname, '..', 'src');
const code = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.ts') && !/^i18n(\.de)?\.ts$/.test(f))
  .map((f) => readFileSync(join(SRC, f), 'utf8'))
  // The page title and skip link are filled in below the tables themselves.
  .concat(readFileSync(join(SRC, 'i18n.ts'), 'utf8').split('const tables')[1]!)
  .join('\n');

/** Keys built on the fly (`land.tier.${tier}`) count as used when they fit the pattern. */
const patterns = [...code.matchAll(/`([a-z][\w.-]*\.(?:[\w.-]|\$\{[^`}]+\})*)`/gi)]
  .map((m) => m[1]!)
  .filter((p) => p.includes('${'))
  .map(
    (p) =>
      new RegExp(
        `^${p
          .split(/\$\{[^}]+\}/)
          .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
          .join('[\\w-]+')}$`,
      ),
  );
const used = (key: string): boolean =>
  code.includes(`'${key}'`) ||
  patterns.some((p) => p.test(key)) ||
  // The gift flow's own wording of another line.
  (key.endsWith('.gift') && used(key.slice(0, -'.gift'.length))) ||
  // A status without a card (`scan.status.${s}.free`).
  (key.endsWith('.free') && used(key.slice(0, -'.free'.length)));

describe('copy', () => {
  it('has no lines the app never shows', () => {
    expect(keysOf('nl').filter((k) => !used(k))).toEqual([]);
  });

  it('says everything in all three languages', () => {
    expect(keysOf('en').sort()).toEqual(keysOf('nl').sort());
    expect(keysOf('de').sort()).toEqual(keysOf('nl').sort());
  });
});
