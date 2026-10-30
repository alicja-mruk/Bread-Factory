import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';

import { PressableScale } from '@/components/motion/pressable-scale';
import { SearchBar } from '@/components/search-bar';
import { Chip } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { SORT_MODES, type BreadFilters } from '@/lib/bread-search';
import { useTheme } from '@/lib/theme';
import type { IconName } from '@/components/ui';

type ToggleButtonProps = { icon: IconName; label: string; active: boolean; onPress: () => void };

const ToggleButton = ({ icon, label, active, onPress }: ToggleButtonProps) => {
  const { colors } = useTheme();

  return (
    <PressableScale
      scaleTo={0.9}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={{
        width: 46,
        height: 46,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: active ? colors.primary : colors.surfaceAlt,
      }}
    >
      <Ionicons name={icon} size={22} color={active ? colors.onPrimary : colors.text} />
    </PressableScale>
  );
};

type HomeFiltersProps = {
  filters: BreadFilters;
  tags: string[];
  onChange: (patch: Partial<BreadFilters>) => void;
};

export const HomeFilters = ({ filters, tags, onChange }: HomeFiltersProps) => {
  const { t } = useI18n();
  const [sortOpen, setSortOpen] = useState(false);

  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <SearchBar
            value={filters.query}
            onChangeText={(query) => onChange({ query })}
            placeholder={t('home.search')}
          />
        </View>
        <ToggleButton
          icon={filters.favoritesOnly ? 'heart' : 'heart-outline'}
          label={t('filters.favorites')}
          active={filters.favoritesOnly}
          onPress={() => onChange({ favoritesOnly: !filters.favoritesOnly })}
        />
        <ToggleButton
          icon="swap-vertical"
          label={t('filters.sort')}
          active={sortOpen}
          onPress={() => setSortOpen((open) => !open)}
        />
      </View>
      {sortOpen ? (
        <Animated.View
          entering={FadeInDown.duration(200)}
          exiting={FadeOut.duration(120)}
          style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}
        >
          {SORT_MODES.map((mode) => (
            <Chip
              key={mode}
              label={t(`filters.sort.${mode}`)}
              selected={filters.sort === mode}
              onPress={() => onChange({ sort: mode })}
            />
          ))}
        </Animated.View>
      ) : null}
      {tags.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, alignItems: 'center' }}
        >
          {tags.map((tag) => (
            <Chip
              key={tag}
              icon="pricetag-outline"
              label={tag}
              selected={filters.tag === tag}
              onPress={() => onChange({ tag: filters.tag === tag ? null : tag })}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
};
