import { createElement, type ComponentType } from 'react';
import { View } from 'react-native';

const builder: object = new Proxy(() => undefined, {
  get: (_target, prop) => (prop === 'then' ? undefined : builder),
  apply: () => builder,
});

const createAnimatedComponent = <P extends object>(Component: ComponentType<P>) => {
  const Animated = ({
    entering,
    exiting,
    layout,
    ...rest
  }: P & { entering?: unknown; exiting?: unknown; layout?: unknown }) => {
    void entering;
    void exiting;
    void layout;

    return createElement(Component, rest as P);
  };

  return Animated;
};

const useSharedValue = <T,>(initial: T) => {
  const box = { value: initial, get: () => box.value, set: (next: T) => void (box.value = next) };

  return box;
};

const identity = <T,>(value: T) => value;

module.exports = {
  __esModule: true,
  default: { View: createAnimatedComponent(View), createAnimatedComponent },
  createAnimatedComponent,
  useSharedValue,
  useAnimatedStyle: () => ({}),
  withSpring: identity,
  withTiming: identity,
  withSequence: (...values: unknown[]) => values[values.length - 1],
  withRepeat: identity,
  FadeIn: builder,
  FadeOut: builder,
  FadeInDown: builder,
  FadeInUp: builder,
  FadeOutUp: builder,
  ZoomIn: builder,
  LinearTransition: builder,
};
