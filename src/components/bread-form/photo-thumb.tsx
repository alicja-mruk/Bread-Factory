import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';

import { Chip } from '@/components/ui';
import { useI18n } from '@/i18n';
import { nextKind } from '@/lib/photo-kind';
import type { PhotoKind } from '@/lib/types';

type PhotoThumbProps = {
  uri: string;
  kind: PhotoKind | null;
  onKind: (kind: PhotoKind | null) => void;
  onRemove: () => void;
};

export const PhotoThumb = ({ uri, kind, onKind, onRemove }: PhotoThumbProps) => {
  const { t } = useI18n();

  return (
    <View style={{ gap: 6, alignItems: 'flex-start' }}>
      <Image
        source={{ uri }}
        style={{ width: 96, height: 96, borderRadius: 12 }}
        contentFit="cover"
      />
      <Pressable
        accessibilityLabel={t('edit.removePhoto')}
        onPress={onRemove}
        style={{
          position: 'absolute',
          top: -6,
          right: -6,
          backgroundColor: '#000a',
          borderRadius: 12,
        }}
      >
        <Ionicons name="close-circle" size={24} color="#fff" />
      </Pressable>
      <Chip
        compact
        selected={!!kind}
        label={kind ? t(`photoKind.${kind}`) : t('photoKind.none')}
        onPress={() => onKind(nextKind(kind))}
      />
    </View>
  );
};
