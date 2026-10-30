type IconProps = { name: string };

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: false,
  PHOTO_BUCKET: 'bread-photos',
  supabase: {},
}));

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const Icon = ({ name }: IconProps) => React.createElement(Text, { testID: `icon-${name}` }, name);

  return { Ionicons: Icon, MaterialCommunityIcons: Icon };
});

jest.mock('expo-system-ui', () => ({ setBackgroundColorAsync: jest.fn(() => Promise.resolve()) }));

jest.mock('react-native-reanimated', () => require('./reanimated-mock'));

jest.mock('react-native-view-shot', () => ({
  captureRef: jest.fn(async () => 'file:///cache/poster.jpg'),
}));
