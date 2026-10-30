import { FadeInDown } from 'react-native-reanimated';

export const stagger = (index: number, step = 60) =>
  FadeInDown.duration(260).delay(Math.min(index, 10) * step);
