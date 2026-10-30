import { PHOTO_KINDS, type PhotoKind } from '@/lib/types';

export const nextKind = (kind: PhotoKind | null): PhotoKind | null => {
  if (kind === null) return PHOTO_KINDS[0];
  const index = PHOTO_KINDS.indexOf(kind);

  return index === PHOTO_KINDS.length - 1 ? null : PHOTO_KINDS[index + 1];
};
