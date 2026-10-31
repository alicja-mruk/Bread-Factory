import type { Bread } from '@/lib/types';

export type AuthorGroup = { userId: string; name: string | null; breads: Bread[] };

export const groupByAuthor = (breads: Bread[]): AuthorGroup[] => {
  const groups = new Map<string, AuthorGroup>();

  for (const bread of breads) {
    const group = groups.get(bread.user_id) ?? {
      userId: bread.user_id,
      name: bread.author ?? null,
      breads: [],
    };
    group.breads.push(bread);
    groups.set(bread.user_id, group);
  }

  return [...groups.values()].sort((a, b) => {
    if (a.name === null) return b.name === null ? 0 : 1;
    if (b.name === null) return -1;

    return a.name.localeCompare(b.name);
  });
};
