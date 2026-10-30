// Shared Jest setup: native storage and the Supabase client have no meaning in unit tests.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@/lib/supabase', () => ({
  isSupabaseConfigured: false,
  PHOTO_BUCKET: 'bread-photos',
  supabase: {},
}));

// Icon fonts cannot load in Jest; render the icon name as text so tests can still find icons.
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const Icon = ({ name }: { name: string }) => React.createElement(Text, { testID: `icon-${name}` }, name);
  return { Ionicons: Icon, MaterialCommunityIcons: Icon };
});
