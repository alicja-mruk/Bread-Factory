import { useWindowDimensions } from 'react-native';

import { HomeMaxWidth, Spacing } from '@/constants/theme';

export const GRID_GAP = 16;
const MIN_CARD_WIDTH = 280;

export const computeGrid = (windowWidth: number) => {
  const inner = Math.min(windowWidth, HomeMaxWidth) - Spacing.md * 2;
  const columns =
    windowWidth < 600
      ? 2
      : Math.max(2, Math.min(4, Math.floor((inner + GRID_GAP) / (MIN_CARD_WIDTH + GRID_GAP))));
  const cardWidth = (inner - GRID_GAP * (columns - 1)) / columns;

  return { columns, cardWidth };
};

export const useGridColumns = () => computeGrid(useWindowDimensions().width);
