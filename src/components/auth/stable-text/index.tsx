import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';

type Props = Omit<ComponentProps<typeof AppText>, 'children'> & {
  texts: string[];
  active: number;
};

export const StableText = ({ texts, active, style, ...rest }: Props) => {
  const longest = texts.reduce((a, b) => (b.length > a.length ? b : a), '');

  return (
    <View>
      <AppText
        {...rest}
        style={[style, styles.sizer]}
        aria-hidden
        importantForAccessibility="no-hide-descendants"
      >
        {longest}
      </AppText>
      <AppText {...rest} style={[style, styles.visible]}>
        {texts[active]}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  sizer: { opacity: 0 },
  visible: { position: 'absolute', top: 0, left: 0, right: 0 },
});
