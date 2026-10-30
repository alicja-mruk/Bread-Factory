import { Image } from 'expo-image';
import { FlatList, View, useWindowDimensions } from 'react-native';

import { MaxContentWidth } from '@/constants/theme';
import { useTheme } from '@/lib/theme';
import type { Photo } from '@/lib/types';

/** Swipeable square photos with page dots. Renders nothing for a bread without photos. */
export const PhotoCarousel = ({
  photos,
  index,
  onIndexChange,
}: {
  photos: Photo[];
  index: number;
  onIndexChange: (index: number) => void;
}) => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const photoWidth = Math.min(width, MaxContentWidth);

  if (photos.length === 0) return null;

  return (
    <View style={{ alignItems: 'center' }}>
      <FlatList
        data={photos}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={{ width: photoWidth }}
        keyExtractor={(p) => p.id}
        onMomentumScrollEnd={(e) => onIndexChange(Math.round(e.nativeEvent.contentOffset.x / photoWidth))}
        renderItem={({ item }) => (
          <Image source={{ uri: item.url }} style={{ width: photoWidth, aspectRatio: 1 }} contentFit="cover" />
        )}
      />
      {photos.length > 1 ? (
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
          {photos.map((p, i) => (
            <View
              key={p.id}
              style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: i === index ? colors.primary : colors.border }}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
};
