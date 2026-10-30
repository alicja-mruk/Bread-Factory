import { Image } from 'expo-image';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, View, useWindowDimensions } from 'react-native';

import { AppText, Button, Card, IconButton, Screen, Stars, confirm, notify } from '@/components/ui';
import { MaxContentWidth, Radius } from '@/constants/theme';
import { deleteBread, getBread } from '@/lib/breads';
import { formatDate } from '@/lib/format';
import { emailPhoto, savePhoto, sharePhoto } from '@/lib/share';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

export default function BreadDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [bread, setBread] = useState<Bread | null>(null);
  const [missing, setMissing] = useState(false);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getBread(id)
        .then((b) => {
          setBread(b);
          setMissing(!b);
        })
        .catch((e) => notify('Could not load bread', (e as Error).message));
    }, [id]),
  );

  if (!bread) {
    return (
      <Screen scroll={false}>
        {missing ? <AppText secondary>This bread no longer exists.</AppText> : <ActivityIndicator color={colors.primary} />}
      </Screen>
    );
  }

  const photoWidth = Math.min(width, MaxContentWidth);
  const current = bread.photos[index];

  async function run(name: string, action: (url: string) => Promise<unknown>) {
    if (!current) return notify('Add a photo first', 'Edit this bread to add a photo you can share.');
    setBusy(name);
    try {
      const result = await action(current.url);
      if (result === 'gallery') notify('Saved', 'The photo is in your gallery.');
    } catch (e) {
      notify('Something went wrong', (e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!(await confirm('Delete bread?', `"${bread!.title}" and its photos will be removed for good.`, 'Delete'))) return;
    try {
      await deleteBread(bread!);
      router.back();
    } catch (e) {
      notify('Could not delete', (e as Error).message);
    }
  }

  const facts: [string, string | null][] = [
    ['Baked', formatDate(bread.baked_on)],
    ['Weight', bread.weight_g ? `${bread.weight_g} g` : null],
    ['Hydration', bread.hydration_pct ? `${bread.hydration_pct} %` : null],
    ['Oven', bread.oven_temp_c ? `${bread.oven_temp_c} °C` : null],
    ['Bake time', bread.bake_minutes ? `${bread.bake_minutes} min` : null],
    ['Flour', bread.flour],
    ['Starter / yeast', bread.starter],
  ];

  return (
    <Screen padded={false}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton icon="create-outline" label="Edit" onPress={() => router.push({ pathname: '/bread/edit', params: { id: bread.id } })} />
          ),
        }}
      />

      {bread.photos.length > 0 ? (
        <View style={{ alignItems: 'center' }}>
          <FlatList
            data={bread.photos}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={{ width: photoWidth }}
            keyExtractor={(p) => p.id}
            onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / photoWidth))}
            renderItem={({ item }) => (
              <Image source={{ uri: item.url }} style={{ width: photoWidth, aspectRatio: 1 }} contentFit="cover" />
            )}
          />
          {bread.photos.length > 1 ? (
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
              {bread.photos.map((p, i) => (
                <View
                  key={p.id}
                  style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: i === index ? colors.primary : colors.border }}
                />
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={{ padding: 16, gap: 16 }}>
        <View style={{ gap: 6 }}>
          <AppText variant="title">{bread.title}</AppText>
          <Stars value={bread.rating} size={22} />
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button
            style={{ flex: 1, paddingHorizontal: 8 }}
            icon="share-social"
            label="Share"
            loading={busy === 'share'}
            onPress={() => run('share', (url) => sharePhoto(bread, url))}
          />
          <Button
            style={{ flex: 1, paddingHorizontal: 8 }}
            variant="secondary"
            icon="download-outline"
            label="Save"
            loading={busy === 'save'}
            onPress={() => run('save', (url) => savePhoto(bread, url))}
          />
          <Button
            style={{ flex: 1, paddingHorizontal: 8 }}
            variant="secondary"
            icon="mail-outline"
            label="E-mail"
            loading={busy === 'email'}
            onPress={() => run('email', (url) => emailPhoto(bread, url))}
          />
        </View>

        <Card>
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16 }}>
                <AppText secondary>{k}</AppText>
                <AppText style={{ flexShrink: 1, textAlign: 'right', fontWeight: '600' }}>{v}</AppText>
              </View>
            ))}
        </Card>

        {bread.crumb_rating || bread.crust_rating || bread.flavor_rating ? (
          <Card>
            <AppText variant="label" secondary>
              Tasting
            </AppText>
            {(
              [
                ['Crumb', bread.crumb_rating],
                ['Crust', bread.crust_rating],
                ['Flavor', bread.flavor_rating],
              ] as const
            ).map(([label, value]) => (
              <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <AppText>{label}</AppText>
                <Stars value={value} />
              </View>
            ))}
          </Card>
        ) : null}

        {bread.ingredients.length > 0 ? (
          <Card>
            <AppText variant="label" secondary>
              Ingredients
            </AppText>
            {bread.ingredients.map((ing, i) => (
              <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AppText>{ing.name}</AppText>
                <AppText secondary>{ing.grams ? `${ing.grams} g` : ''}</AppText>
              </View>
            ))}
          </Card>
        ) : null}

        {bread.process ? <TextCard label="Process" text={bread.process} /> : null}
        {bread.notes ? <TextCard label="Notes" text={bread.notes} /> : null}

        <Button variant="danger" icon="trash-outline" label="Delete bread" onPress={remove} style={{ marginTop: 8 }} />
      </View>
    </Screen>
  );
}

function TextCard({ label, text }: { label: string; text: string }) {
  return (
    <Card style={{ borderRadius: Radius.md }}>
      <AppText variant="label" secondary>
        {label}
      </AppText>
      <AppText>{text}</AppText>
    </Card>
  );
}
