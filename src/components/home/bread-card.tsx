import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, BreadIcon, Stars } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

/** One bread in the home grid: cover photo, name, date, weight and rating. */
export const BreadCard = ({ bread, width }: { bread: Bread; width: number }) => {
  const { colors } = useTheme();
  const { locale } = useI18n();
  const cover = bread.photos[0]?.url;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/bread/[id]', params: { id: bread.id } })}
      style={({ pressed }) => [
        styles.card,
        { width, backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}>
      {cover ? (
        <Image source={{ uri: cover }} style={{ width: '100%', aspectRatio: 1 }} contentFit="cover" transition={150} />
      ) : (
        <View style={{ width: '100%', aspectRatio: 1, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
          <BreadIcon size={44} color={colors.textSecondary} />
        </View>
      )}
      {bread.photos.length > 1 ? (
        <View style={styles.badge}>
          <Ionicons name="images" size={12} color="#fff" />
          <AppText variant="small" style={{ color: '#fff', fontSize: 12 }}>
            {bread.photos.length}
          </AppText>
        </View>
      ) : null}
      <View style={{ padding: 12, gap: 4 }}>
        <AppText variant="heading" numberOfLines={1} style={{ fontSize: 16 }}>
          {bread.title}
        </AppText>
        <AppText variant="small" secondary numberOfLines={1}>
          {formatDate(bread.baked_on, locale)}
          {bread.weight_g ? ` · ${bread.weight_g} g` : ''}
        </AppText>
        <Stars value={bread.rating} size={14} />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
});
