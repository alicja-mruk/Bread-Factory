import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, View } from 'react-native';

import { AppText, Button, Card, Chip, Field, IconButton, Screen, Stars, notify } from '@/components/ui';
import { getBread, saveBread } from '@/lib/breads';
import { parseNumber, todayIso } from '@/lib/format';
import { useTheme } from '@/lib/theme';
import type { Ingredient, Photo } from '@/lib/types';

const QUICK_INGREDIENTS = ['Flour', 'Water', 'Salt', 'Yeast', 'Sourdough starter', 'Olive oil', 'Seeds', 'Honey'];

type IngredientRow = { name: string; grams: string };

export default function EditBread() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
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
      .catch((e) => notify('Could not load bread', (e as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  async function pick(source: 'library' | 'camera') {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return notify('Camera permission is needed to take photos');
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
    if (!title.trim()) return notify('Give your bread a name');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(bakedOn)) return notify('Date must look like 2026-10-30');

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
      notify('Could not save', (e as Error).message);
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
      <Stack.Screen options={{ title: id ? 'Edit bread' : 'New bread', headerRight: () => (
        <IconButton icon="close" label="Cancel" onPress={() => router.back()} />
      ) }} />

      <Card>
        <AppText variant="label" secondary>
          Photos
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
          <Chip icon="images-outline" label="Add from library" onPress={() => pick('library')} />
          {Platform.OS !== 'web' ? <Chip icon="camera-outline" label="Take photo" onPress={() => pick('camera')} /> : null}
        </View>
      </Card>

      <Field label="Name" value={title} onChangeText={setTitle} placeholder="Country sourdough" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field style={{ flex: 1 }} label="Baked on" value={bakedOn} onChangeText={setBakedOn} placeholder="YYYY-MM-DD" />
        <Field style={{ flex: 1 }} label="Weight" suffix="g" value={weight} onChangeText={setWeight} keyboardType="numeric" />
      </View>

      <Field label="Flour" value={flour} onChangeText={setFlour} placeholder="T65 wheat 80% + rye 20%" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field style={{ flex: 1 }} label="Hydration" suffix="%" value={hydration} onChangeText={setHydration} keyboardType="numeric" />
        <Field style={{ flex: 1 }} label="Starter / yeast" value={starter} onChangeText={setStarter} placeholder="20% levain" />
      </View>

      <Card>
        <AppText variant="label" secondary>
          Ingredients
        </AppText>
        {ingredients.map((row, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <Field style={{ flex: 2 }} label={i === 0 ? 'Name' : ''} value={row.name} onChangeText={(v) => updateIngredient(i, { name: v })} />
            <Field
              style={{ flex: 1 }}
              label={i === 0 ? 'Amount' : ''}
              suffix="g"
              value={row.grams}
              onChangeText={(v) => updateIngredient(i, { grams: v })}
              keyboardType="numeric"
            />
            <IconButton icon="remove-circle-outline" label="Remove ingredient" color={colors.danger} onPress={() => setIngredients((r) => r.filter((_, idx) => idx !== i))} />
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {QUICK_INGREDIENTS.map((name) => (
            <Chip key={name} icon="add" label={name} onPress={() => setIngredients((r) => [...r, { name, grams: '' }])} />
          ))}
          <Chip icon="add" label="Other" onPress={() => setIngredients((r) => [...r, { name: '', grams: '' }])} />
        </View>
      </Card>

      <Field label="Process (fermentation, shaping, proofing)" value={process} onChangeText={setProcess} multiline placeholder="Autolyse 1 h, 4 folds, 14 h cold proof…" />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Field style={{ flex: 1 }} label="Oven" suffix="°C" value={oven} onChangeText={setOven} keyboardType="numeric" />
        <Field style={{ flex: 1 }} label="Bake time" suffix="min" value={bakeMinutes} onChangeText={setBakeMinutes} keyboardType="numeric" />
      </View>

      <Card>
        <AppText variant="label" secondary>
          Rating
        </AppText>
        <RatingRow label="Overall" value={rating} onChange={setRating} size={28} />
        <RatingRow label="Crumb" value={crumb} onChange={setCrumb} />
        <RatingRow label="Crust" value={crust} onChange={setCrust} />
        <RatingRow label="Flavor" value={flavor} onChange={setFlavor} />
      </Card>

      <Field label="Notes" value={notes} onChangeText={setNotes} multiline placeholder="What to change next time…" />

      <Button label={id ? 'Save changes' : 'Add bread'} icon="checkmark" onPress={save} loading={saving} />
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
  return (
    <View>
      <Image source={{ uri }} style={{ width: 96, height: 96, borderRadius: 12 }} contentFit="cover" />
      <Pressable
        accessibilityLabel="Remove photo"
        onPress={onRemove}
        style={{ position: 'absolute', top: -6, right: -6, backgroundColor: '#000a', borderRadius: 12 }}>
        <Ionicons name="close-circle" size={24} color="#fff" />
      </Pressable>
    </View>
  );
}
