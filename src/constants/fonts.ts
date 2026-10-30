/** Font family names registered in the root layout (one family per weight, as React Native requires). */
export const Font = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  displaySemibold: 'Fraunces_600SemiBold',
  display: 'Fraunces_700Bold',
} as const;

/** Maps a CSS font weight to the matching body font family. */
export const bodyFont = (weight: string | number | undefined): string => {
  const w = Number(weight) || 400;
  if (w >= 700) return Font.bold;
  if (w >= 600) return Font.semibold;
  if (w >= 500) return Font.medium;
  return Font.regular;
};
