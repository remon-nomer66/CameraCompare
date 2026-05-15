import { describe, expect, it } from 'vitest';
import { computeLayout, __testing__ } from './compose';

describe('truncate (internal)', () => {
  it('returns original when within limit', () => {
    expect(__testing__.truncate('hello', 10)).toBe('hello');
  });
  it('appends ellipsis when over limit', () => {
    const out = __testing__.truncate('1234567890', 5);
    expect(out.length).toBe(5);
    expect(out.endsWith('…')).toBe(true);
  });
});

describe('computeLayout', () => {
  it('produces 2 slot rects for pair mode', () => {
    const layout = computeLayout(1080, 1350, 'pair', true);
    expect(layout.slotRects).toHaveLength(2);
  });

  it('produces 4 slot rects for quad mode', () => {
    const layout = computeLayout(1080, 1350, 'quad', true);
    expect(layout.slotRects).toHaveLength(4);
  });

  it('slot rects in pair mode are positioned side-by-side at the same Y', () => {
    const layout = computeLayout(1080, 1350, 'pair', true);
    const [left, right] = layout.slotRects;
    expect(left).toBeDefined();
    expect(right).toBeDefined();
    expect(left!.y).toBe(right!.y);
    expect(right!.x).toBeGreaterThan(left!.x);
  });

  it('slot rects extend to the left and right edges of the canvas', () => {
    const W = 1080;
    const layout = computeLayout(W, 1350, 'pair', true);
    const [left, right] = layout.slotRects;
    expect(left!.x).toBe(0);
    expect(right!.x + right!.width).toBe(W);
  });

  it('quad mode slots also extend to the canvas edges', () => {
    const W = 1080;
    const layout = computeLayout(W, 1350, 'quad', true);
    expect(layout.slotRects[0]!.x).toBe(0);
    expect(layout.slotRects[1]!.x + layout.slotRects[1]!.width).toBe(W);
    expect(layout.slotRects[2]!.x).toBe(0);
    expect(layout.slotRects[3]!.x + layout.slotRects[3]!.width).toBe(W);
  });

  it('quad mode arranges rows top-bottom', () => {
    const layout = computeLayout(1080, 1350, 'quad', true);
    const [tl, tr, bl, br] = layout.slotRects;
    expect(tl!.y).toBe(tr!.y);
    expect(bl!.y).toBe(br!.y);
    expect(bl!.y).toBeGreaterThan(tl!.y);
  });

  it('bottom label rects sit immediately below their slot images', () => {
    const layout = computeLayout(1080, 1350, 'pair', true);
    expect(layout.bottomLabelRects).toHaveLength(2);
    const slot = layout.slotRects[0]!;
    const label = layout.bottomLabelRects[0]!;
    expect(label.x).toBe(slot.x);
    expect(label.width).toBe(slot.width);
    expect(label.y).toBeGreaterThanOrEqual(slot.y + slot.height);
  });

  it('brand area collapses to zero height when hasBrand is false', () => {
    const withBrand = computeLayout(1080, 1350, 'pair', true);
    const withoutBrand = computeLayout(1080, 1350, 'pair', false);
    expect(withoutBrand.brandRect.height).toBe(0);
    expect(withoutBrand.slotRects[0]!.y).toBeLessThan(withBrand.slotRects[0]!.y);
  });

  it('disclaimer rect is at the bottom of the canvas', () => {
    const layout = computeLayout(1080, 1350, 'pair', true);
    expect(layout.disclaimerRect.y + layout.disclaimerRect.height).toBeLessThanOrEqual(1350);
    expect(layout.disclaimerRect.y).toBeGreaterThan(layout.slotRects[0]!.y);
  });

  it('all slot rects are contained within canvas bounds', () => {
    const layout = computeLayout(1080, 1350, 'quad', true);
    for (const r of layout.slotRects) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.y).toBeGreaterThanOrEqual(0);
      expect(r.x + r.width).toBeLessThanOrEqual(1080);
      expect(r.y + r.height).toBeLessThanOrEqual(1350);
    }
  });
});
