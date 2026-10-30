import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { DetailPlaceholder } from '@/components/bread-detail/detail-placeholder';
import { FactsCard } from '@/components/bread-detail/facts-card';
import { FormulaCard } from '@/components/bread-detail/formula-card';
import { PhotoCarousel } from '@/components/bread-detail/photo-carousel';
import { ShareActions } from '@/components/bread-detail/share-actions';
import { TastingCard } from '@/components/bread-detail/tasting-card';
import { TextCard } from '@/components/bread-detail/text-card';
import { AppText, Button, IconButton, Screen, Stars } from '@/components/ui';
import { useBread } from '@/hooks/use-bread';
import { useRemoveBread } from '@/hooks/use-remove-bread';
import { useI18n } from '@/i18n';
import { buildFactGroups } from '@/lib/bread-facts';

const BreadDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale } = useI18n();
  const { bread, missing } = useBread(id);
  const removeBread = useRemoveBread();
  const [photoIndex, setPhotoIndex] = useState(0);

  if (!bread) return <DetailPlaceholder missing={missing} />;

  const facts = buildFactGroups(bread, t, locale);

  return (
    <Screen padded={false}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton
              icon="create-outline"
              label={t('detail.edit')}
              onPress={() => router.push({ pathname: '/bread/edit', params: { id: bread.id } })}
            />
          ),
        }}
      />

      <PhotoCarousel photos={bread.photos} index={photoIndex} onIndexChange={setPhotoIndex} />

      <View style={{ padding: 16, gap: 16 }}>
        <View style={{ gap: 6 }}>
          <AppText variant="title">{bread.title}</AppText>
          <Stars value={bread.rating} size={22} />
        </View>

        <ShareActions bread={bread} photoUrl={bread.photos[photoIndex]?.url} />

        <FactsCard title={null} facts={facts.overview} />
        <FactsCard title={t('section.fermentation')} facts={facts.fermentation} />
        <FactsCard title={t('section.bake')} facts={facts.baking} />
        <TastingCard rows={facts.tasting} />
        <FormulaCard ingredients={bread.ingredients} />

        {bread.process ? <TextCard label={t('detail.process')} text={bread.process} /> : null}
        {bread.notes ? <TextCard label={t('detail.notes')} text={bread.notes} /> : null}

        <Button
          variant="danger"
          icon="trash-outline"
          label={t('detail.delete')}
          onPress={() => removeBread(bread)}
          style={{ marginTop: 8 }}
        />
      </View>
    </Screen>
  );
};

export default BreadDetail;
