import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';

import { DetailPlaceholder } from '@/components/bread-detail/detail-placeholder';
import { FactsCard } from '@/components/bread-detail/facts-card';
import { HistoryCard } from '@/components/bread-detail/history-card';
import { FormulaCard } from '@/components/bread-detail/formula-card';
import { NutritionCard } from '@/components/bread-detail/nutrition-card';
import { PhotoCarousel } from '@/components/bread-detail/photo-carousel';
import { ToolActions } from '@/components/bread-detail/tool-actions';
import { ShareActions } from '@/components/bread-detail/share-actions';
import { StatTiles } from '@/components/bread-detail/stat-tiles';
import { TastingCard } from '@/components/bread-detail/tasting-card';
import { TextCard } from '@/components/bread-detail/text-card';
import { AppText, Button, IconButton, Screen, Stars } from '@/components/ui';
import { DetailMaxWidth, MaxContentWidth, WideBreakpoint } from '@/constants/theme';
import { useBread, useBreads, useSetFavorite } from '@/api/breads';
import { useAuth } from '@/lib/auth';
import { buildLineage } from '@/lib/lineage';
import { useRemoveBread } from '@/hooks/use-remove-bread';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import { exportRecipeCard } from '@/lib/export/files';
import { buildFactGroups } from '@/lib/bread-facts';

const WIDE_PHOTO_SIZE = 460;

const BreadDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale } = useI18n();
  const { width } = useWindowDimensions();
  const { bread, missing } = useBread(id);
  const removeBread = useRemoveBread();
  const [photoIndex, setPhotoIndex] = useState(0);
  const setFavorite = useSetFavorite();
  const { session } = useAuth();
  const { all } = useBreads();
  const viewed = useRef<string | null>(null);

  useEffect(() => {
    if (!bread || viewed.current === bread.id) return;
    viewed.current = bread.id;
    trackEvent('bread_viewed', {
      bread_type: bread.bread_type ?? 'none',
      photos: bread.photos.length,
      rating: bread.rating ?? 0,
      owner: bread.user_id === session?.user.id,
    });
  }, [bread, session]);

  if (!bread) return <DetailPlaceholder missing={missing} />;

  const wide = width >= WideBreakpoint;
  const facts = buildFactGroups(bread, t, locale);
  const owner = bread.user_id === session?.user.id;
  const favorite = bread.favorite;

  const toggleFavorite = () => {
    trackEvent('favorite_toggled', { on: !favorite });
    setFavorite({ id: bread.id, favorite: !favorite }).catch((e: Error) =>
      notify(t('common.error'), e.message),
    );
  };

  const photos = (
    <PhotoCarousel
      photos={bread.photos}
      index={photoIndex}
      onIndexChange={setPhotoIndex}
      width={wide ? WIDE_PHOTO_SIZE : Math.min(width, MaxContentWidth)}
      rounded={wide}
      aspectRatio={wide || width < 600 ? 4 / 3 : 16 / 9}
    />
  );
  const heading = (
    <View style={{ gap: 8 }}>
      <AppText variant="title" style={{ fontSize: 32, lineHeight: 38 }}>
        {bread.title}
      </AppText>
      <Stars value={bread.rating} size={24} />
    </View>
  );
  const actions = (
    <ToolActions
      canScale={bread.ingredients.some((i) => i.grams)}
      onBakeAgain={() => {
        trackEvent('bake_again_started');
        router.push({ pathname: '/bread/edit', params: { copyFrom: bread.id } });
      }}
      onTimer={() => router.push({ pathname: '/bread/timers', params: { id: bread.id } })}
      onScale={() => router.push({ pathname: '/bread/scale', params: { id: bread.id } })}
      onPdf={() => {
        trackEvent('export', { format: 'pdf', scope: 'single', count: 1 });
        exportRecipeCard(bread).catch((e: Error) => notify(t('common.error'), e.message));
      }}
    >
      <ShareActions bread={bread} photoUrl={bread.photos[photoIndex]?.url} />
    </ToolActions>
  );
  const details = (
    <>
      <StatTiles items={facts.highlights} />
      <FactsCard title={t('detail.overview')} facts={facts.overview} />
      <FactsCard
        title={t('section.fermentation')}
        titleIcon="timer-outline"
        facts={facts.fermentation}
      />
      <FactsCard title={t('section.bake')} titleIcon="fire" facts={facts.baking} />
      <TastingCard rows={facts.tasting} />
      {owner ? <HistoryCard current={bread} lineage={buildLineage(all, bread.id)} /> : null}
      <FormulaCard ingredients={bread.ingredients} />
      <NutritionCard nutrition={facts.nutrition} />
      {bread.process ? (
        <TextCard icon="notebook-outline" label={t('detail.process')} text={bread.process} />
      ) : null}
      {bread.notes ? (
        <TextCard icon="text-box-outline" label={t('detail.notes')} text={bread.notes} />
      ) : null}
      {owner ? (
        <Button
          variant="danger"
          icon="trash-outline"
          label={t('detail.delete')}
          onPress={() => removeBread(bread)}
          style={{ marginTop: 8 }}
        />
      ) : null}
    </>
  );

  const editButton = (
    <Stack.Screen
      options={{
        headerRight: () =>
          owner ? (
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <IconButton
                icon={favorite ? 'heart' : 'heart-outline'}
                label={favorite ? t('detail.unfavorite') : t('detail.favorite')}
                onPress={toggleFavorite}
              />
              <IconButton
                icon="create-outline"
                label={t('detail.edit')}
                onPress={() => router.push({ pathname: '/bread/edit', params: { id: bread.id } })}
              />
            </View>
          ) : null,
      }}
    />
  );

  if (wide) {
    return (
      <Screen maxWidth={DetailMaxWidth}>
        {editButton}
        <View style={{ flexDirection: 'row', gap: 32, alignItems: 'flex-start' }}>
          <View
            style={[
              { width: WIDE_PHOTO_SIZE, gap: 16 },
              Platform.OS === 'web' && ({ position: 'sticky', top: 16 } as object),
            ]}
          >
            {photos}
            {actions}
          </View>
          <View style={{ flex: 1, gap: 16 }}>
            {heading}
            {details}
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      {editButton}
      {photos}
      <View style={{ padding: 16, gap: 16 }}>
        {heading}
        {actions}
        {details}
      </View>
    </Screen>
  );
};

export default BreadDetail;
