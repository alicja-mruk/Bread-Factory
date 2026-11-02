import { Share, View } from 'react-native';
import { useState } from 'react';

import { HomeEmpty } from '@/components/home/home-empty';
import { PressableScale } from '@/components/motion/pressable-scale';
import { ShoppingResult } from '@/components/shopping/shopping-result';
import { AppText, Card, Chip, InfoNote, Screen } from '@/components/ui';
import { useBreads } from '@/api/breads';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { buildShoppingList } from '@/lib/shopping';

const MAX_BATCHES = 5;

const Shopping = () => {
  const { t } = useI18n();
  const { all, loading, error } = useBreads('');
  const [batches, setBatches] = useState<Record<string, number>>({});

  const toggle = (id: string) =>
    setBatches((current) => {
      const { [id]: removed, ...rest } = current;

      return removed ? rest : { ...rest, [id]: 1 };
    });
  const cycle = (id: string) =>
    setBatches((current) => ({ ...current, [id]: (current[id] % MAX_BATCHES) + 1 }));

  const chosen = all.filter((bread) => batches[bread.id]);
  const items = buildShoppingList(
    chosen.map((bread) => ({ ingredients: bread.ingredients, batches: batches[bread.id] })),
  );

  const share = () => {
    trackEvent('shopping_list_shared', { breads: chosen.length, items: items.length });

    return Share.share({
      title: t('shopping.shareTitle'),
      message: items.map((i) => `${i.name}: ${i.grams} g`).join('\n'),
    });
  };

  if (!loading && all.length === 0) {
    return (
      <Screen>
        <HomeEmpty error={error} query="" help={t('tools.noBreadsHelp')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Card style={{ gap: 12 }}>
        <AppText variant="label" secondary>
          {t('shopping.pick')}
        </AppText>
        <View style={{ gap: 8 }}>
          {all.map((bread) => (
            <View key={bread.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ flex: 1, alignItems: 'flex-start' }}>
                <Chip
                  label={bread.title}
                  selected={!!batches[bread.id]}
                  onPress={() => toggle(bread.id)}
                />
              </View>
              {batches[bread.id] ? (
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={t('shopping.batches', { n: batches[bread.id] })}
                  onPress={() => cycle(bread.id)}
                >
                  <AppText variant="label">
                    {t('shopping.batches', { n: batches[bread.id] })}
                  </AppText>
                </PressableScale>
              ) : null}
            </View>
          ))}
        </View>
      </Card>
      {items.length === 0 ? (
        <InfoNote text={t('shopping.empty')} />
      ) : (
        <ShoppingResult items={items} onShare={share} />
      )}
    </Screen>
  );
};

export default Shopping;
