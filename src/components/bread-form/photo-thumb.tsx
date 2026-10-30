import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';

import { useI18n } from '@/i18n';

type PhotoThumbProps = { uri: string; onRemove: () => void };

export const PhotoThumb = ({ uri, onRemove }: PhotoThumbProps) => {
  const { t } = useI18n();

  return (
    <View>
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
    </View>
  );
};
