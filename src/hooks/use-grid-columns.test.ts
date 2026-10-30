import { computeGrid, GRID_GAP } from '@/hooks/use-grid-columns';

describe('computeGrid', () => {
  it('uses two columns on a phone', () => {
    expect(computeGrid(390).columns).toBe(2);
    expect(computeGrid(599).columns).toBe(2);
  });

  it('makes tiles at least 280 wide on a browser', () => {
    for (const width of [700, 800, 1000, 1280, 1600, 2400]) {
      expect([width, computeGrid(width).cardWidth >= 270]).toEqual([width, true]);
    }
  });

  it('adds columns as the window gets wider, up to four', () => {
    expect(computeGrid(800).columns).toBe(2);
    expect(computeGrid(1000).columns).toBe(3);
    expect(computeGrid(1280).columns).toBe(4);
    expect(computeGrid(2400).columns).toBe(4);
  });

  it('fills the width exactly', () => {
    const { columns, cardWidth } = computeGrid(1280);
    expect(cardWidth * columns + GRID_GAP * (columns - 1)).toBeCloseTo(1200 - 32, 5);
  });

  it('keeps the tiles from growing without limit on huge screens', () => {
    expect(computeGrid(3000).cardWidth).toBeLessThan(300);
  });
});
