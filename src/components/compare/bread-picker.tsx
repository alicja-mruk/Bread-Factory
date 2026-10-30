import { ScrollView, View } from 'react-native';

import { BreadThumb } from '@/components/compare/bread-thumb';
import { PressableScale } from '@/components/motion/pressable-scale';
import { AppText, Card } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

const TILE = 92;

type BreadPickerProps = {
  title: string;
  breads: Bread[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export const BreadPicker = ({ title, breads, selectedId, onSelect }: BreadPickerProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <Card>
      <AppText variant="label" secondary>
        {title}
      </AppText>
      {breads.length === 0 ? (
        <AppText secondary>{t('home.noResultsTitle')}</AppText>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12 }}
        >
          {breads.map((bread) => {
            const selected = bread.id === selectedId;

            return (
              <PressableScale
                key={bread.id}
                accessibilityRole="button"
                accessibilityLabel={bread.title}
                accessibilityState={{ selected }}
                onPress={() => onSelect(bread.id)}
                style={{ width: TILE, gap: 6 }}
              >
                <View
                  style={{
                    borderRadius: 16,
                    borderWidth: 3,
                    borderColor: selected ? colors.primary : 'transparent',
                    padding: 2,
                  }}
                >
                  <BreadThumb bread={bread} size={TILE - 10} />
                </View>
                <AppText
                  numberOfLines={2}
                  style={{ fontSize: 13, fontWeight: selected ? '700' : '400' }}
                >
                  {bread.title}
                </AppText>
              </PressableScale>
            );
          })}
        </ScrollView>
      )}
    </Card>
  );
};
