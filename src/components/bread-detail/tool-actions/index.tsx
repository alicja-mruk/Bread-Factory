import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { stagger } from '@/components/motion/enter';
import { Button } from '@/components/ui';
import type { IconName } from '@/components/ui';
import { useI18n } from '@/i18n';

type ToolActionsProps = {
  canScale: boolean;
  onBakeAgain: () => void;
  onTimer: () => void;
  onScale: () => void;
  onPdf: () => void;
};

export const ToolActions = ({
  canScale,
  onBakeAgain,
  onTimer,
  onScale,
  onPdf,
}: ToolActionsProps) => {
  const { t } = useI18n();
  const secondary: { key: string; icon: IconName; label: string; onPress: () => void }[] = [
    { key: 'timer', icon: 'timer-outline', label: t('detail.timers'), onPress: onTimer },
    ...(canScale
      ? [
          {
            key: 'scale',
            icon: 'scale-outline' as IconName,
            label: t('detail.scale'),
            onPress: onScale,
          },
        ]
      : []),
    { key: 'pdf', icon: 'document-text-outline', label: t('detail.pdf'), onPress: onPdf },
  ];

  return (
    <View style={{ gap: 8 }}>
      <Animated.View entering={stagger(0, 50)}>
        <Button icon="repeat" label={t('detail.bakeAgain')} onPress={onBakeAgain} />
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {secondary.map(({ key, ...button }, i) => (
          <Animated.View key={key} entering={stagger(i + 1, 50)} style={{ flex: 1 }}>
            <Button variant="secondary" {...button} />
          </Animated.View>
        ))}
      </View>
    </View>
  );
};
