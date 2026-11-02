import { Image } from 'expo-image';
import type { ComponentRef, Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import type { PosterContent } from '@/lib/share/web-poster';

export const POSTER_WIDTH = 360;
const PHOTO_HEIGHT = 270;
const FOOTER_HEIGHT = 150;
export const POSTER_HEIGHT = PHOTO_HEIGHT + FOOTER_HEIGHT;

type SharePosterProps = {
  content: PosterContent;
  photoUrl: string;
  onLoad: () => void;
  posterRef: Ref<ComponentRef<typeof View>>;
};

export const SharePoster = ({ content, photoUrl, onLoad, posterRef }: SharePosterProps) => (
  <View ref={posterRef} collapsable={false} style={styles.poster}>
    <Image source={{ uri: photoUrl }} onLoad={onLoad} style={styles.photo} contentFit="cover" />
    <View style={styles.footer}>
      <View style={styles.top}>
        <AppText variant="title" numberOfLines={2} style={styles.title}>
          {content.title}
        </AppText>
        {content.facts ? <AppText style={styles.facts}>{content.facts}</AppText> : null}
      </View>
      <View style={styles.brandRow}>
        <View style={styles.brand}>
          <Image source={require('../../../assets/images/icon.png')} style={styles.logo} />
          <AppText style={styles.brandName}>Chlebek</AppText>
        </View>
        <AppText style={styles.date}>{content.date}</AppText>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  poster: { width: POSTER_WIDTH, height: POSTER_HEIGHT, backgroundColor: '#FAF6F0' },
  photo: { width: POSTER_WIDTH, height: PHOTO_HEIGHT },
  footer: {
    height: FOOTER_HEIGHT,
    paddingHorizontal: 20,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  top: { gap: 4 },
  title: { color: '#2B2118', fontSize: 24, lineHeight: 30 },
  facts: { color: '#7A6A58', fontSize: 14 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 22, height: 22, borderRadius: 6 },
  brandName: { color: '#B8662B', fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' },
  date: { color: '#7A6A58', fontSize: 13 },
});
