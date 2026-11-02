import dayjs from 'dayjs';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { MonthGrid } from '@/components/calendar/month-grid';
import { NavButton } from '@/components/calendar/nav-button';
import { AppText, Button } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { monthTitle, shiftMonth } from '@/lib/calendar';
import { parseIso, todayIso } from '@/lib/format';
import { useTheme } from '@/lib/theme';

type CalendarDialogProps = {
  value: string;
  onClose: () => void;
  onSelect: (iso: string) => void;
};

export const CalendarDialog = ({ value, onClose, onSelect }: CalendarDialogProps) => {
  const { colors } = useTheme();
  const { t, locale } = useI18n();
  const selected = parseIso(value);
  const [view, setView] = useState({
    year: dayjs(selected).year(),
    month: dayjs(selected).month(),
  });
  const today = todayIso();

  const move = (months: number) => setView((current) => shiftMonth(current, months));

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        {}
        <Pressable
          style={[styles.dialog, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <View style={styles.header}>
            <NavButton icon="play-back" label={t('date.prevYear')} onPress={() => move(-12)} />
            <NavButton icon="chevron-back" label={t('date.prevMonth')} onPress={() => move(-1)} />
            <AppText
              variant="heading"
              style={{ flex: 1, textAlign: 'center', textTransform: 'capitalize' }}
            >
              {monthTitle(view.year, view.month, locale)}
            </AppText>
            <NavButton icon="chevron-forward" label={t('date.nextMonth')} onPress={() => move(1)} />
            <NavButton icon="play-forward" label={t('date.nextYear')} onPress={() => move(12)} />
          </View>

          <MonthGrid view={view} value={value} today={today} locale={locale} onSelect={onSelect} />

          <View style={{ flexDirection: 'row', gap: 8, marginTop: Spacing.sm }}>
            <Button
              style={{ flex: 1 }}
              variant="secondary"
              label={t('common.cancel')}
              onPress={onClose}
            />
            <Button
              style={{ flex: 1 }}
              icon="today-outline"
              label={t('date.today')}
              onPress={() => onSelect(today)}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
