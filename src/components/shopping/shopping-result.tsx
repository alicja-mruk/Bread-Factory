import { View } from 'react-native';

import { AppText, Button, Card } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { ShoppingItem } from '@/lib/shopping';

type ShoppingResultProps = { items: ShoppingItem[]; onShare: () => void };

export const ShoppingResult = ({ items, onShare }: ShoppingResultProps) => {
  const { t } = useI18n();

  return (
    <>
      <Card style={{ gap: 10 }}>
        <AppText variant="label" secondary>
          {t('shopping.total')}
        </AppText>
        {items.map((item) => (
          <View key={item.name} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText>{item.name}</AppText>
            <AppText variant="heading" style={{ fontSize: 17 }}>
              {item.grams} g
            </AppText>
          </View>
        ))}
      </Card>
      <Button
        variant="secondary"
        icon="share-outline"
        label={t('shopping.copy')}
        onPress={onShare}
      />
    </>
  );
};
