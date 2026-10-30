import { View } from 'react-native';

import { AppText, Card, Divider } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { CompareRow } from '@/lib/compare';
import { useTheme } from '@/lib/theme';

type CompareTableProps = { titleA: string; titleB: string; rows: CompareRow[] };

export const CompareTable = ({ titleA, titleB, rows }: CompareTableProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <Card style={{ gap: 0 }}>
      <View style={{ flexDirection: 'row', gap: 12, paddingBottom: 10 }}>
        <View style={{ flex: 1 }} />
        <AppText variant="label" style={{ flex: 1.2 }} numberOfLines={2}>
          {titleA}
        </AppText>
        <AppText variant="label" style={{ flex: 1.2 }} numberOfLines={2}>
          {titleB}
        </AppText>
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
