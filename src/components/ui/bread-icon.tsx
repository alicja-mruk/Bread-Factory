import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useTheme } from '@/lib/theme';

type BreadIconProps = {
  size?: number;
  color?: string;
  name?: 'bread-slice' | 'bread-slice-outline' | 'baguette';
};

export const BreadIcon = ({ size = 40, color, name = 'bread-slice' }: BreadIconProps) => {
  const { colors } = useTheme();

  return <MaterialCommunityIcons name={name} size={size} color={color ?? colors.primary} />;
};
