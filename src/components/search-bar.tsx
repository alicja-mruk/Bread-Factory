import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Font } from '@/constants/fonts';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

export const SearchBar = ({ value, onChangeText, placeholder }: SearchBarProps) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: colors.surfaceAlt,
          borderColor: focused ? colors.primary : 'transparent',
        },
      ]}
    >
      <Ionicons name="search" size={20} color={focused ? colors.primary : colors.textSecondary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        returnKeyType="search"
        autoCorrect={false}
        style={[
          styles.input,
          { color: colors.text, fontFamily: Font.regular },
          Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
        ]}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.clearSearch')}
          hitSlop={8}
          onPress={() => onChangeText('')}
        >
          <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 50,
    paddingHorizontal: 16,
    borderRadius: Radius.md,
    borderWidth: 2,
  },
  input: { flex: 1, fontSize: 16, minHeight: 46, paddingVertical: 8 },
});
