import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { stagger } from '@/components/motion/enter';
import { ActionTile, Button } from '@/components/ui';
import type { IconName } from '@/components/ui';
import { useI18n } from '@/i18n';

type ToolActionsProps = {
  canScale: boolean;
  onBakeAgain: () => void;
  onTimer: () => void;
  onScale: () => void;
  onPdf: () => void;
  children?: ReactNode;
};

export const ToolActions = ({
  canScale,
  onBakeAgain,
  onTimer,
  onScale,
  onPdf,
  children,
}: ToolActionsProps) => {
  const { t } = useI18n();
  const tools: { key: string; icon: IconName; label: string; onPress: () => void }[] = [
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
      <Animated.View entering={stagger(1, 50)} style={{ flexDirection: 'row', gap: 8 }}>
        {children}
        {tools.map(({ key, ...tile }) => (
          <ActionTile key={key} style={{ flex: 1 }} {...tile} />
        ))}
      </Animated.View>
    </View>
  );
};
