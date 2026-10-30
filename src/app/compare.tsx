import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BreadPicker } from '@/components/compare/bread-picker';
import { IngredientDiff } from '@/components/compare/ingredient-diff';
import { CompareTable } from '@/components/compare/compare-table';
import { InfoNote, Screen } from '@/components/ui';
import { SearchBar } from '@/components/search-bar';
import { useBreads } from '@/hooks/use-breads';
import { useI18n } from '@/i18n';
import { filterBreads } from '@/lib/bread-search';
import { compareBreads } from '@/lib/compare';

const Compare = () => {
  const { t, locale } = useI18n();
  const params = useLocalSearchParams<{ a?: string; b?: string }>();
  const { breads } = useBreads('');
  const [idA, setIdA] = useState<string | null>(params.a ?? null);
  const [idB, setIdB] = useState<string | null>(params.b ?? null);
  const [query, setQuery] = useState('');
  const visible = filterBreads(breads, query);
  const a = breads.find((b) => b.id === idA);
  const b = breads.find((x) => x.id === idB);

  if (breads.length < 2) {
    return (
      <Screen>
        <InfoNote text={t('compare.needTwo')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <SearchBar value={query} onChangeText={setQuery} placeholder={t('home.search')} />
      <BreadPicker title={t('compare.first')} breads={visible} selectedId={idA} onSelect={setIdA} />
      <BreadPicker
        title={t('compare.second')}
        breads={visible}
        selectedId={idB}
        onSelect={setIdB}
      />
      {a && b ? (
        <>
          <CompareTable a={a} b={b} rows={compareBreads(a, b, locale)} />
          <IngredientDiff a={a} b={b} />
        </>
      ) : (
        <InfoNote text={t('compare.pick')} />
      )}
    </Screen>
  );
};

export default Compare;
