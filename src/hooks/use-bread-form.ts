import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { useI18n } from '@/i18n';
import { getBread, saveBread } from '@/lib/breads';
import {
  breadToForm,
  createEmptyForm,
  formToInput,
  ingredientRowsToFormula,
  type Form,
  type IngredientRow,
  type SetField,
} from '@/lib/bread-form';
import { notify } from '@/lib/feedback';
import { parseNumber } from '@/lib/format';
import { analyzeFormula, bakeLossPct, inferKind } from '@/lib/formula';
import { analyzeNutrition } from '@/lib/nutrition';
import type { Photo } from '@/lib/types';

export type PhotosApi = {
  kept: Photo[];
  added: { uri: string }[];
  removeKept: (id: string) => void;
  removeAdded: (index: number) => void;
  pick: (source: 'library' | 'camera') => Promise<void>;
};

export type IngredientsApi = {
  rows: IngredientRow[];
  add: (row: Omit<IngredientRow, 'kcal'>) => void;
  update: (index: number, patch: Partial<IngredientRow>) => void;
  rename: (index: number, name: string) => void;
  remove: (index: number) => void;
};

export const useBreadForm = (id?: string) => {
  const { t } = useI18n();
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Form>(createEmptyForm);
  const [rows, setRows] = useState<IngredientRow[]>([]);
  const [keptPhotos, setKeptPhotos] = useState<Photo[]>([]);
  const [newPhotos, setNewPhotos] = useState<{ uri: string }[]>([]);

  const set: SetField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    if (!id) return;
    getBread(id)
      .then((b) => {
        if (!b) return;
        const loaded = breadToForm(b);
        setForm(loaded.form);
        setRows(loaded.ingredients);
        setKeptPhotos(b.photos);
      })
      .catch((e) => notify(t('edit.loadFailed'), (e as Error).message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const formula = analyzeFormula(ingredientRowsToFormula(rows));
  const bakeLoss = bakeLossPct(parseNumber(form.doughWeight), parseNumber(form.weight));
  const nutrition = analyzeNutrition(
    ingredientRowsToFormula(rows),
    parseNumber(form.weight),
    parseNumber(form.doughWeight),
  );

  const pick = async (source: 'library' | 'camera') => {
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
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
    if (!result.canceled)
      setNewPhotos((prev) => [...prev, ...result.assets.map((a) => ({ uri: a.uri }))]);
  };

  const save = async () => {
    if (!form.title.trim()) return notify(t('edit.nameRequired'));

    setSaving(true);
    try {
      const breadId = await saveBread({
        id,
        keptPhotos,
        newPhotos,
        input: formToInput(form, rows, formula.hydration),
      });
      if (id) router.back();
      else router.replace({ pathname: '/bread/[id]', params: { id: breadId } });
    } catch (e) {
      notify(t('edit.saveFailed'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const photos: PhotosApi = {
    kept: keptPhotos,
    added: newPhotos,
    removeKept: (photoId) => setKeptPhotos((l) => l.filter((x) => x.id !== photoId)),
    removeAdded: (index) => setNewPhotos((l) => l.filter((_, idx) => idx !== index)),
    pick,
  };

  const ingredients: IngredientsApi = {
    rows,
    add: (row) => setRows((r) => [...r, { ...row, kcal: '' }]),
    update: (index, patch) =>
      setRows((r) => r.map((row, idx) => (idx === index ? { ...row, ...patch } : row))),
    rename: (index, name) =>
      setRows((r) =>
        r.map((row, idx) =>
          idx === index ? { ...row, name, kind: inferKind(name) ?? row.kind } : row,
        ),
      ),
    remove: (index) => setRows((r) => r.filter((_, idx) => idx !== index)),
  };

  return { loading, saving, form, set, photos, ingredients, formula, nutrition, bakeLoss, save };
};
