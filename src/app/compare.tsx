import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BreadPicker } from '@/components/compare/bread-picker';
import { CompareTable } from '@/components/compare/compare-table';
import { AppText, Card, InfoNote, Screen } from '@/components/ui';
import { useBreads } from '@/hooks/use-breads';
import { useI18n } from '@/i18n';
import { compareBreads, ingredientDiff } from '@/lib/compare';

const Compare = () => {
  const { t, locale } = useI18n();
  const params = useLocalSearchParams<{ a?: string; b?: string }>();
  const { breads } = useBreads('');
  const [idA, setIdA] = useState<string | null>(params.a ?? null);
  const [idB, setIdB] = useState<string | null>(params.b ?? null);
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
      <BreadPicker title={t('compare.first')} breads={breads} selectedId={idA} onSelect={setIdA} />
      <BreadPicker title={t('compare.second')} breads={breads} selectedId={idB} onSelect={setIdB} />
      {a && b ? (
        <>
          <CompareTable titleA={a.title} titleB={b.title} rows={compareBreads(a, b, locale)} />
          <Card style={{ gap: 8 }}>
            <AppText variant="label" secondary>
              {t('section.formula')}
            </AppText>
            {ingredientDiff(a, b).map((row) => (
              <AppText key={row.name} style={{ fontSize: 15 }}>
                {row.name}: {row.a ?? '—'} → {row.b ?? '—'} g
              </AppText>
            ))}
          </Card>
        </>
      ) : (
        <InfoNote text={t('compare.pick')} />
      )}
    </Screen>
  );
};

export default Compare;
