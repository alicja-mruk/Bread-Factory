import type { CommunityIconName } from '@/components/ui';

export type RatingKey = 'overall' | 'crust' | 'spring' | 'crumb' | 'aroma' | 'flavor';

export const RATING_ICONS: Record<RatingKey, CommunityIconName> = {
  overall: 'trophy-outline',
  crust: 'baguette',
  spring: 'arrow-expand-up',
  crumb: 'grain',
  aroma: 'flower-outline',
  flavor: 'silverware-fork-knife',
};
