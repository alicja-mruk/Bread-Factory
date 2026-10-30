import { View } from 'react-native';

import { BreadThumb } from '@/components/compare/bread-thumb';
import { AppText, Card, Divider } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { CompareRow } from '@/lib/compare';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

type CompareTableProps = { a: Bread; b: Bread; rows: CompareRow[] };

export const CompareTable = ({ a, b, rows }: CompareTableProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <Card style={{ gap: 0 }}>
      <View style={{ flexDirection: 'row', gap: 12, paddingBottom: 10 }}>
        <View style={{ flex: 1 }} />
        {[a, b].map((bread) => (
          <View key={bread.id} style={{ flex: 1.2, gap: 8 }}>
            <BreadThumb bread={bread} size={64} />
            <AppText variant="label" numberOfLines={2}>
              {bread.title}
            </AppText>
          </View>
        ))}
      </View>
      {rows.map((row) => (
        <View key={row.key}>
          <Divider />
          <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 10 }}>
            <AppText secondary style={{ flex: 1, fontSize: 14 }}>
              {row.label}
            </AppText>
            {[row.a, row.b].map((value, i) => (
              <AppText
                key={i}
                style={{
                  flex: 1.2,
                  fontSize: 15,
                  fontWeight: row.differs ? '700' : '400',
                  color: row.differs ? colors.primary : colors.text,
                }}
              >
                {value ?? t('compare.none')}
              </AppText>
            ))}
          </View>
        </View>
      ))}
    </Card>
  );
};
