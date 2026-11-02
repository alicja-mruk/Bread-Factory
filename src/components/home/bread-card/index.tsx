import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/motion/pressable-scale';

import { AppText, BreadIcon, Stars } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { analyzeNutrition } from '@/lib/nutrition';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

type BreadCardProps = { bread: Bread; width: number };

export const BreadCard = ({ bread, width }: BreadCardProps) => {
  const { colors, cardShadow } = useTheme();
  const { t, locale } = useI18n();
  const cover = bread.photos[0]?.url;
  const aspectRatio = width >= 240 ? 4 / 3 : 1;
  const nutrition = analyzeNutrition(bread.ingredients, bread.weight_g, bread.dough_weight_g);

  return (
    <PressableScale
      scaleTo={0.97}
      onPress={() => router.push({ pathname: '/bread/[id]', params: { id: bread.id } })}
      style={[styles.card, { width, backgroundColor: colors.surface, boxShadow: cardShadow }]}
    >
      {cover ? (
        <Image
          source={{ uri: cover }}
          style={{ width: '100%', aspectRatio }}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View
          style={{
            width: '100%',
            aspectRatio,
            backgroundColor: colors.surfaceAlt,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BreadIcon size={44} color={colors.textSecondary} />
        </View>
      )}
      {bread.favorite ? (
        <View style={[styles.badge, styles.favorite]}>
          <Ionicons name="heart" size={13} color="#fff" />
        </View>
      ) : null}
      {bread.photos.length > 1 ? (
        <View style={styles.badge}>
          <Ionicons name="images" size={12} color="#fff" />
          <AppText variant="small" style={{ color: '#fff', fontSize: 12 }}>
            {bread.photos.length}
          </AppText>
        </View>
      ) : null}
      <View style={{ padding: 12, gap: 4 }}>
        <AppText variant="heading" numberOfLines={1} style={{ fontSize: width >= 240 ? 19 : 16 }}>
          {bread.title}
        </AppText>
        <AppText secondary numberOfLines={1} style={{ fontSize: width >= 240 ? 15 : 14 }}>
          {formatDate(bread.baked_on, locale)}
          {bread.weight_g ? ` · ${bread.weight_g} g` : ''}
        </AppText>
        {nutrition ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <MaterialCommunityIcons
              name="lightning-bolt-outline"
              size={15}
              color={colors.primary}
            />
            <AppText secondary numberOfLines={1} style={{ fontSize: width >= 240 ? 14 : 13 }}>
              {t('nutrition.kcalPer100g', { value: nutrition.per100g })}
            </AppText>
          </View>
        ) : null}
        {bread.author !== undefined ? (
          <AppText secondary numberOfLines={1} style={{ fontSize: 13 }}>
            {t('detail.by', { name: bread.author ?? t('detail.byBaker') })}
          </AppText>
        ) : null}
        <Stars value={bread.rating} size={width >= 240 ? 18 : 14} />
      </View>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  favorite: { left: 8, right: 'auto' },
  card: { borderRadius: Radius.md, overflow: 'hidden' },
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
