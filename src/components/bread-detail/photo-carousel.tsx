import { Image } from 'expo-image';
import { FlatList, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';
import type { Photo } from '@/lib/types';

type PhotoCarouselProps = {
  photos: Photo[];
  width: number;
  rounded?: boolean;
  aspectRatio?: number;
  index: number;
  onIndexChange: (index: number) => void;
};

export const PhotoCarousel = ({
  photos,
  index,
  onIndexChange,
  width: photoWidth,
  rounded = false,
  aspectRatio = 1,
}: PhotoCarouselProps) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  if (photos.length === 0) return null;

  return (
    <View style={{ alignItems: 'center', width: photoWidth }}>
      <FlatList
        data={photos}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={{ width: photoWidth, borderRadius: rounded ? Radius.lg : 0 }}
        keyExtractor={(p) => p.id}
        scrollEventThrottle={32}
        onScroll={(e) => {
          const next = Math.round(e.nativeEvent.contentOffset.x / photoWidth);
          if (next !== index) onIndexChange(next);
        }}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item.url }}
            style={{ width: photoWidth, aspectRatio }}
            contentFit="cover"
          />
        )}
      />
      {photos[index]?.kind ? (
        <View
          style={{
            position: 'absolute',
            left: 12,
            top: 12,
            backgroundColor: 'rgba(0,0,0,0.55)',
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: Radius.pill,
          }}
        >
          <AppText style={{ color: '#fff', fontSize: 13 }}>
            {t(`photoKind.${photos[index].kind}`)}
          </AppText>
        </View>
      ) : null}
      {photos.length > 1 ? (
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
          {photos.map((p, i) => (
            <View
              key={p.id}
              style={{
                width: 7,
                height: 7,
                borderRadius: 4,
                backgroundColor: i === index ? colors.primary : colors.border,
              }}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
};
