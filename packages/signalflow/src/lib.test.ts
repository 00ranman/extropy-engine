import { describe, it, expect } from 'vitest';
import { packageClaim, closeLoop, ringTill, tillSpark } from './lib.js';

describe('SignalFlow packager', () => {
  it('faces do not mint — packaging only', () => {
    const packed = packageClaim({ face: 'localflow', class: 'errand.ride' });
    expect(packed.strip.state).toBe('open');
    expect(packed.look.blind).toBe(true);
    expect(packed.look.parts).toBe(10);
  });

  it('fail-closed without both edges', () => {
    const packed = packageClaim({ face: 'homeflow', class: 'home.chore' });
    expect(closeLoop(packed, { bothSigned: false, deltaTSeconds: 60 }).minted).toBe(false);
  });

  it('instant close slams to 0', () => {
    const packed = packageClaim({ face: 'quest-market', class: 'quest.micro' });
    const closed = closeLoop(packed, { bothSigned: true, deltaTSeconds: 0 });
    expect(closed.minted).toBe(false);
  });

  it('both edges + elapsed time mints from kernel', () => {
    const packed = packageClaim({ face: 'localflow', class: 'errand.ride' });
    const closed = closeLoop(packed, { bothSigned: true, deltaTSeconds: 180 });
    expect(closed.minted).toBe(true);
  });

  it('explicit deltaS 0 does not mint', () => {
    const packed = packageClaim({ face: 'localflow', class: 'errand.ride', instrumentDeltaS: 0 });
    expect(packed.proposedDeltaS).toBe(0);
    expect(closeLoop(packed, { bothSigned: true, deltaTSeconds: 120 }).minted).toBe(false);
  });

  it('till sale does not mint XP — EP dies, cash rings', () => {
    const sale = ringTill({
      xpStanding: 10,
      standing: { CT: 1, H_cap: 0.5, S: 1, listPrice: 20 },
    });
    expect(sale.strip.class).toBe('till.sale');
    expect(sale.spark.burned).toBe(true);
    expect(sale.cash).toBeGreaterThanOrEqual(0);
  });
});

describe('ticket limits', () => {
  it('respects the normalized cap, including legacy H and explicit zero', () => {
    const cases = [
      [{}, 10],
      [{ H: 0.25 }, 5],
      [{ H: 1, H_cap: 0 }, 0],
      [{ H_cap: -1 }, 0],
      [{ H_cap: 1.5 }, 20],
      [{ H_cap: 1 }, 20],
      [{ H_cap: 0.5, S: 0.5 }, 10],
    ] as const;
    for (const [factors, expected] of cases) {
      const { spark, cash } = ringTill({
        xpStanding: 100,
        standing: { CT: 1, listPrice: 20, ...factors },
      });
      expect(spark.EP).toBe(expected);
      expect(cash).toBe(20 - expected);
    }
  });

  it('applies the cap once to the ticket and leaves an unpriced preview raw', () => {
    const standing = { H_cap: 0.25, CT: 1, lambda: 0 };
    expect(tillSpark(100, standing).EP).toBe(25);
    for (const xp of [19.999, 20, 20.001]) {
      const { spark, cash } = ringTill({ xpStanding: xp, standing: { ...standing, listPrice: 20 } });
      expect(spark.L).toBe(0.25);
      expect(spark.EP).toBeCloseTo(Math.min(xp / 4, 5), 10);
      expect(cash + spark.EP).toBeCloseTo(20, 10);
    }
  });

  it('never applies a preview to a missing or invalid ticket', () => {
    for (const listPrice of [undefined, -1, 0, NaN, Infinity]) {
      const { spark, cash } = ringTill({ xpStanding: 100, standing: { CT: 1, listPrice } });
      expect(spark.EP).toBe(0);
      expect(cash).toBe(0);
    }
  });
});
