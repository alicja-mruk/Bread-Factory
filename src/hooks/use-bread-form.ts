import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { useI18n } from '@/i18n';
import { useSaveBread } from '@/api/breads';
import { getBread, type NewPhoto } from '@/lib/breads';
import {
  breadToForm,
  createEmptyForm,
  formToInput,
  ingredientRowsToFormula,
  type Form,
  type IngredientRow,
  type SetField,
} from '@/lib/bread-form';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import { parseNumber } from '@/lib/format';
import { analyzeFormula, bakeLossPct, inferKind } from '@/lib/formula';
import { analyzeNutrition } from '@/lib/nutrition';
import type { Photo, PhotoKind } from '@/lib/types';
import { copyBreadInput } from '@/lib/bread-copy';

export type PhotosApi = {
  kept: Photo[];
  added: NewPhoto[];
  removeKept: (id: string) => void;
  removeAdded: (index: number) => void;
  setKeptKind: (id: string, kind: PhotoKind | null) => void;
  setAddedKind: (index: number, kind: PhotoKind | null) => void;
  pick: (source: 'library' | 'camera') => Promise<void>;
};

export type IngredientsApi = {
  rows: IngredientRow[];
  add: (row: Omit<IngredientRow, 'kcal'>) => void;
  update: (index: number, patch: Partial<IngredientRow>) => void;
  rename: (index: number, name: string) => void;
  remove: (index: number) => void;
};

export const useBreadForm = (id?: string, copyFrom?: string) => {
  const { t } = useI18n();
  const [loading, setLoading] = useState(!!(id ?? copyFrom));
  const [saving, setSaving] = useState(false);
  const saveBread = useSaveBread();
  const [form, setForm] = useState<Form>(createEmptyForm);
  const [rows, setRows] = useState<IngredientRow[]>([]);
  const [keptPhotos, setKeptPhotos] = useState<Photo[]>([]);
  const [newPhotos, setNewPhotos] = useState<NewPhoto[]>([]);
  const [parentId, setParentId] = useState<string | null>(null);

  const set: SetField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    const sourceId = id ?? copyFrom;
    if (!sourceId) return;
    getBread(sourceId)
      .then((b) => {
        if (!b) return;
        const loaded = breadToForm(id ? b : copyBreadInput(b));
        setForm(loaded.form);
        setRows(loaded.ingredients);
        if (id) setKeptPhotos(b.photos);
        else setParentId(b.id);
      })
      .catch((e) => notify(t('edit.loadFailed'), (e as Error).message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, copyFrom]);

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
    if (!result.canceled) {
      trackEvent('photo_added', { source, count: result.assets.length });
      setNewPhotos((prev) => [...prev, ...result.assets.map((a) => ({ uri: a.uri, kind: null }))]);
    }
  };

  const save = async () => {
    if (!form.title.trim()) return notify(t('edit.nameRequired'));

    setSaving(true);
    try {
      const breadId = await saveBread({
        id,
        keptPhotos,
        newPhotos,
        input: {
          ...formToInput(form, rows, formula.hydration),
          ...(parentId ? { parent_id: parentId } : {}),
        },
      });
      trackEvent('bread_saved', {
        mode: id ? 'edited' : parentId ? 'bake_again' : 'created',
        photos: keptPhotos.length + newPhotos.length,
        ingredients: rows.length,
        tags: form.tags.length,
        shared: form.shared,
        rated: form.rating !== null,
        bread_type: form.breadType ?? 'none',
      });
      if (id) router.back();
      else router.replace({ pathname: '/bread/[id]', params: { id: breadId } });
    } catch (e) {
      trackEvent('bread_save_failed', {
        mode: id ? 'edited' : parentId ? 'bake_again' : 'created',
      });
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
    setKeptKind: (photoId, kind) => {
      trackEvent('photo_kind_set', { kind: kind ?? 'none' });
      setKeptPhotos((l) => l.map((x) => (x.id === photoId ? { ...x, kind } : x)));
    },
    setAddedKind: (index, kind) => {
      trackEvent('photo_kind_set', { kind: kind ?? 'none' });
      setNewPhotos((l) => l.map((x, idx) => (idx === index ? { ...x, kind } : x)));
    },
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
