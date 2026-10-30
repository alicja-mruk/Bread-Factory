import { Image } from 'expo-image';
import type { ComponentRef, Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';

export const POSTER_WIDTH = 360;
const FOOTER_HEIGHT = 92;
export const POSTER_HEIGHT = POSTER_WIDTH + FOOTER_HEIGHT;

type SharePosterProps = {
  title: string;
  photoUrl: string;
  onLoad: () => void;
  posterRef: Ref<ComponentRef<typeof View>>;
};

export const SharePoster = ({ title, photoUrl, onLoad, posterRef }: SharePosterProps) => (
  <View ref={posterRef} collapsable={false} style={styles.poster}>
    <Image source={{ uri: photoUrl }} onLoad={onLoad} style={styles.photo} contentFit="cover" />
    <View style={styles.footer}>
      <AppText variant="title" numberOfLines={2} style={styles.title}>
        {title}
      </AppText>
      <AppText style={styles.brand}>Chlebek</AppText>
    </View>
  </View>
);

const styles = StyleSheet.create({
  poster: { width: POSTER_WIDTH, height: POSTER_HEIGHT, backgroundColor: '#FAF6F0' },
  photo: { width: POSTER_WIDTH, height: POSTER_WIDTH },
  footer: { height: FOOTER_HEIGHT, paddingHorizontal: 20, justifyContent: 'center', gap: 2 },
  title: { color: '#2B2118', fontSize: 24, lineHeight: 30 },
  brand: { color: '#B8662B', fontSize: 13, letterSpacing: 1.2, textTransform: 'uppercase' },
});
