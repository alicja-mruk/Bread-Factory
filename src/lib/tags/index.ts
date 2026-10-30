const normalize = (value: string): string => value.trim().replace(/\s+/g, ' ').slice(0, 24);

export const addTag = (tags: string[], value: string): string[] => {
  const tag = normalize(value);
  if (!tag || tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return tags;

  return [...tags, tag];
};

export const removeTag = (tags: string[], tag: string): string[] => tags.filter((t) => t !== tag);

export const allTags = (lists: string[][]): string[] =>
  [...new Set(lists.flat())].sort((a, b) => a.localeCompare(b));
