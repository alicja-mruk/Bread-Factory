import { FadeInDown } from 'react-native-reanimated';

export const stagger = (index: number, step = 60) =>
  FadeInDown.delay(Math.min(index, 10) * step)
    .springify()
    .damping(18)
    .stiffness(150);
