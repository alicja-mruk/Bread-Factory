import { Platform, ScrollView, View } from 'react-native';

import { PhotoThumb } from '@/components/bread-form/photo-thumb';
import { chipRow } from '@/components/bread-form/styles';
import { Section } from '@/components/section';
import { Chip } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { PhotosApi } from '@/hooks/use-bread-form';

export const PhotosSection = ({ photos }: { photos: PhotosApi }) => {
  const { t } = useI18n();
  return (
    <Section title={t('edit.photos')} icon="images-outline">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {photos.kept.map((p) => (
          <PhotoThumb key={p.id} uri={p.url} onRemove={() => photos.removeKept(p.id)} />
        ))}
        {photos.added.map((p, i) => (
          <PhotoThumb key={p.uri + i} uri={p.uri} onRemove={() => photos.removeAdded(i)} />
        ))}
      </ScrollView>
      <View style={chipRow}>
        <Chip icon="images-outline" label={t('edit.addFromLibrary')} onPress={() => photos.pick('library')} />
        {Platform.OS !== 'web' ? <Chip icon="camera-outline" label={t('edit.takePhoto')} onPress={() => photos.pick('camera')} /> : null}
      </View>
    </Section>
  );
};
