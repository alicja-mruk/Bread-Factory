import { useWindowDimensions } from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';

export const GRID_GAP = 12;
/** The home list is a little wider than the detail screens so it can show more columns. */
export const HOME_MAX_WIDTH = MaxContentWidth + 240;

/** Number of card columns for the window width, and the width of one card. */
export const useGridColumns = () => {
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, HOME_MAX_WIDTH);
  const columns = contentWidth >= 900 ? 4 : contentWidth >= 560 ? 3 : 2;
  const cardWidth = (contentWidth - Spacing.md * 2 - GRID_GAP * (columns - 1)) / columns;
  return { columns, cardWidth };
};
