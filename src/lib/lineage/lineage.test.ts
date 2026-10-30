import { buildLineage } from '@/lib/lineage';
import { makeBread } from '@/test/fixtures';

const root = makeBread({ id: 'root', parent_id: null, baked_on: '2026-09-01' });
const mid = makeBread({ id: 'mid', parent_id: 'root', baked_on: '2026-09-15' });
const leaf = makeBread({ id: 'leaf', parent_id: 'mid', baked_on: '2026-10-01' });
const other = makeBread({ id: 'other', parent_id: 'mid', baked_on: '2026-09-20' });
const all = [leaf, other, root, mid];

describe('buildLineage', () => {
  it('lists ancestors from the oldest to the closest', () => {
    expect(buildLineage(all, 'leaf').ancestors.map((b) => b.id)).toEqual(['root', 'mid']);
  });

  it('lists children by bake date', () => {
    expect(buildLineage(all, 'mid').children.map((b) => b.id)).toEqual(['other', 'leaf']);
  });

  it('is empty for a bread with no relatives', () => {
    expect(buildLineage([root], 'root')).toEqual({ ancestors: [], children: [] });
  });

  it('survives a parent that is not in the list and cycles', () => {
    const a = makeBread({ id: 'a', parent_id: 'b' });
    const b = makeBread({ id: 'b', parent_id: 'a' });

    expect(buildLineage([a], 'a').ancestors).toEqual([]);
    expect(buildLineage([a, b], 'a').ancestors.map((x) => x.id)).toEqual(['b']);
  });
});
