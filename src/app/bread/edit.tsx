import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, View } from 'react-native';

import { DateField } from '@/components/date-field';
import { AppText, Button, Card, Chip, Field, IconButton, Screen, Stars, notify } from '@/components/ui';
import { useI18n } from '@/i18n';
import { getBread, saveBread } from '@/lib/breads';
import { parseNumber, todayIso } from '@/lib/format';
import { useTheme } from '@/lib/theme';
import type { Ingredient, Photo } from '@/lib/types';

const QUICK_INGREDIENTS = ['flour', 'water', 'salt', 'yeast', 'starter', 'oil', 'seeds', 'honey'] as const;

type IngredientRow = { name: string; grams: string };

export default function EditBread() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const { t } = useI18n();
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [bakedOn, setBakedOn] = useState(todayIso());
  const [flour, setFlour] = useState('');
  const [weight, setWeight] = useState('');
  const [hydration, setHydration] = useState('');
  const [starter, setStarter] = useState('');
  const [ingredients, setIngredients] = useState<IngredientRow[]>([]);
  const [process, setProcess] = useState('');
  const [oven, setOven] = useState('');
  const [bakeMinutes, setBakeMinutes] = useState('');
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [crumb, setCrumb] = useState<number | null>(null);
  const [crust, setCrust] = useState<number | null>(null);
  const [flavor, setFlavor] = useState<number | null>(null);
  const [keptPhotos, setKeptPhotos] = useState<Photo[]>([]);
  const [newPhotos, setNewPhotos] = useState<{ uri: string }[]>([]);

  useEffect(() => {
    if (!id) return;
    getBread(id)
      .then((b) => {
        if (!b) return;
        setTitle(b.title);
        setBakedOn(b.baked_on);
        setFlour(b.flour ?? '');
        setWeight(b.weight_g?.toString() ?? '');
        setHydration(b.hydration_pct?.toString() ?? '');
        setStarter(b.starter ?? '');
        setIngredients(b.ingredients.map((i) => ({ name: i.name, grams: i.grams?.toString() ?? '' })));
        setProcess(b.process ?? '');
        setOven(b.oven_temp_c?.toString() ?? '');
        setBakeMinutes(b.bake_minutes?.toString() ?? '');
        setNotes(b.notes ?? '');
        setRating(b.rating);
        setCrumb(b.crumb_rating);
        setCrust(b.crust_rating);
        setFlavor(b.flavor_rating);
        setKeptPhotos(b.photos);
      })
      .catch((e) => notify(t('edit.loadFailed'), (e as Error).message))
      .finally(() => setLoading(false));
    // Load once per bread; re-running on language change would wipe unsaved edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function pick(source: 'library' | 'camera') {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return notify(t('edit.cameraPermission'));
    }
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsMultipleSelection: source === 'library',
      quality: 1,
    };
    const result =
      source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (!result.canceled) setNewPhotos((prev) => [...prev, ...result.assets.map((a) => ({ uri: a.uri }))]);
  }

  async function save() {
    if (!title.trim()) return notify(t('edit.nameRequired'));

    const cleanIngredients: Ingredient[] = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({ name: i.name.trim(), grams: parseNumber(i.grams) }));

    setSaving(true);
    try {
      const breadId = await saveBread({
        id,
        keptPhotos,
        newPhotos,
        input: {
          title: title.trim(),
          baked_on: bakedOn,
          flour: flour.trim() || null,
          weight_g: parseNumber(weight),
          hydration_pct: parseNumber(hydration),
          starter: starter.trim() || null,
          ingredients: cleanIngredients,
          process: process.trim() || null,
          oven_temp_c: parseNumber(oven),
          bake_minutes: parseNumber(bakeMinutes),
          notes: notes.trim() || null,
          rating,
          crumb_rating: crumb,
          crust_rating: crust,
          flavor_rating: flavor,
        },
      });
      if (id) router.back();
      else router.replace({ pathname: '/bread/[id]', params: { id: breadId } });
    } catch (e) {
      notify(t('edit.saveFailed'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const updateIngredient = (i: number, patch: Partial<IngredientRow>) =>
    setIngredients((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  if (loading) {
    return (
      <Screen scroll={false}>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: id ? t('nav.editBread') : t('nav.newBread'), headerRight: () => (
        <IconButton icon="close" label={t('common.cancel')} onPress={() => router.back()} />
      ) }} />

      <Card>
        <AppText variant="label" secondary>
          {t('edit.photos')}
        </AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {keptPhotos.map((p) => (
            <PhotoThumb key={p.id} uri={p.url} onRemove={() => setKeptPhotos((l) => l.filter((x) => x.id !== p.id))} />
          ))}
          {newPhotos.map((p, i) => (
            <PhotoThumb key={p.uri + i} uri={p.uri} onRemove={() => setNewPhotos((l) => l.filter((_, idx) => idx !== i))} />
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Chip icon="images-outline" label={t('edit.addFromLibrary')} onPress={() => pick('library')} />
          {Platform.OS !== 'web' ? <Chip icon="camera-outline" label={t('edit.takePhoto')} onPress={() => pick('camera')} /> : null}
        </View>
      </Card>

      <Field label={t('edit.name')} value={title} onChangeText={setTitle} placeholder={t('edit.namePlaceholder')} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <DateField style={{ flex: 1 }} label={t('edit.bakedOn')} value={bakedOn} onChange={setBakedOn} />
        <Field style={{ flex: 1 }} label={t('edit.weight')} suffix={t('unit.g')} value={weight} onChangeText={setWeight} keyboardType="numeric" />
      </View>

      <Field label={t('edit.flour')} value={flour} onChangeText={setFlour} placeholder={t('edit.flourPlaceholder')} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field style={{ flex: 1 }} label={t('edit.hydration')} suffix="%" value={hydration} onChangeText={setHydration} keyboardType="numeric" />
        <Field style={{ flex: 1 }} label={t('edit.starter')} value={starter} onChangeText={setStarter} placeholder={t('edit.starterPlaceholder')} />
      </View>

      <Card>
        <AppText variant="label" secondary>
          {t('edit.ingredients')}
        </AppText>
        {ingredients.map((row, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <Field style={{ flex: 2 }} label={i === 0 ? t('edit.ingredientName') : ''} value={row.name} onChangeText={(v) => updateIngredient(i, { name: v })} />
            <Field
              style={{ flex: 1 }}
              label={i === 0 ? t('edit.ingredientAmount') : ''}
              suffix={t('unit.g')}
              value={row.grams}
              onChangeText={(v) => updateIngredient(i, { grams: v })}
              keyboardType="numeric"
            />
            <IconButton icon="remove-circle-outline" label={t('edit.removeIngredient')} color={colors.danger} onPress={() => setIngredients((r) => r.filter((_, idx) => idx !== i))} />
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {QUICK_INGREDIENTS.map((key) => (
            <Chip
              key={key}
              icon="add"
              label={t(`ingredient.${key}`)}
              onPress={() => setIngredients((r) => [...r, { name: t(`ingredient.${key}`), grams: '' }])}
            />
          ))}
          <Chip icon="add" label={t('edit.otherIngredient')} onPress={() => setIngredients((r) => [...r, { name: '', grams: '' }])} />
        </View>
      </Card>

      <Field label={t('edit.process')} value={process} onChangeText={setProcess} multiline placeholder={t('edit.processPlaceholder')} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field style={{ flex: 1 }} label={t('edit.oven')} suffix="°C" value={oven} onChangeText={setOven} keyboardType="numeric" />
        <Field style={{ flex: 1 }} label={t('edit.bakeTime')} suffix={t('unit.min')} value={bakeMinutes} onChangeText={setBakeMinutes} keyboardType="numeric" />
      </View>

      <Card>
        <AppText variant="label" secondary>
          {t('edit.rating')}
        </AppText>
        <RatingRow label={t('edit.ratingOverall')} value={rating} onChange={setRating} size={28} />
        <RatingRow label={t('edit.ratingCrumb')} value={crumb} onChange={setCrumb} />
        <RatingRow label={t('edit.ratingCrust')} value={crust} onChange={setCrust} />
        <RatingRow label={t('edit.ratingFlavor')} value={flavor} onChange={setFlavor} />
      </Card>

      <Field label={t('edit.notes')} value={notes} onChangeText={setNotes} multiline placeholder={t('edit.notesPlaceholder')} />

      <Button label={id ? t('edit.saveChanges') : t('edit.add')} icon="checkmark" onPress={save} loading={saving} />
    </Screen>
  );
}

function RatingRow({ label, value, onChange, size }: { label: string; value: number | null; onChange: (v: number | null) => void; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <AppText>{label}</AppText>
      <Stars value={value} onChange={onChange} size={size ?? 24} />
    </View>
  );
}

function PhotoThumb({ uri, onRemove }: { uri: string; onRemove: () => void }) {
  const { t } = useI18n();
  return (
    <View>
      <Image source={{ uri }} style={{ width: 96, height: 96, borderRadius: 12 }} contentFit="cover" />
      <Pressable
        accessibilityLabel={t('edit.removePhoto')}
        onPress={onRemove}
        style={{ position: 'absolute', top: -6, right: -6, backgroundColor: '#000a', borderRadius: 12 }}>
        <Ionicons name="close-circle" size={24} color="#fff" />
      </Pressable>
    </View>
  );
}
