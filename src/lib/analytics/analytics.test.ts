const mockCapture = jest.fn(() => Promise.resolve());
const mockScreen = jest.fn(() => Promise.resolve());
const mockOptIn = jest.fn(() => Promise.resolve());
const mockOptOut = jest.fn(() => Promise.resolve());

jest.mock('@/lib/analytics/load-posthog', () => ({
  loadPostHog: () =>
    Promise.resolve(
      jest.fn(() => ({
        capture: mockCapture,
        screen: mockScreen,
        optIn: mockOptIn,
        optOut: mockOptOut,
      })),
    ),
}));

const load = async (withKey: boolean) => {
  jest.resetModules();
  process.env.EXPO_PUBLIC_POSTHOG_KEY = withKey ? 'phc_test' : '';
  const module = require('@react-native-async-storage/async-storage');
  const storage = module.default ?? module;
  await storage.clear();

  return { analytics: require('@/lib/analytics') as typeof import('@/lib/analytics'), storage };
};

describe('screenName', () => {
  it.each([
    ['/', '/'],
    ['/stats', '/stats'],
    ['/bread/0b9d3a52-7f0e-4c1a-9a3c-2f6e5d1c8b77', '/bread/:id'],
    ['/starters/0b9d3a52-7f0e-4c1a-9a3c-2f6e5d1c8b77', '/starters/:id'],
    ['/tools/planner', '/tools/planner'],
  ])('turns %s into %s', async (path, expected) => {
    const { analytics } = await load(false);

    expect(analytics.screenName(path)).toBe(expected);
  });
});

describe('without a PostHog key', () => {
  beforeEach(() => jest.clearAllMocks());

  it('is not configured and sends nothing', async () => {
    const { analytics } = await load(false);
    await analytics.initAnalytics();
    analytics.trackEvent('bread_deleted');
    analytics.trackScreen('/');

    expect(analytics.analyticsConfigured).toBe(false);
    expect(mockCapture).not.toHaveBeenCalled();
    expect(mockScreen).not.toHaveBeenCalled();
  });
});

describe('with a PostHog key', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sends nothing before the stored choice has been read', async () => {
    const { analytics } = await load(true);
    analytics.trackEvent('bread_deleted');

    expect(mockCapture).not.toHaveBeenCalled();
  });

  it('sends events and anonymised screens once initialised', async () => {
    const { analytics } = await load(true);
    await analytics.initAnalytics();
    analytics.trackEvent('export', { format: 'csv', scope: 'all', count: 3 });
    analytics.trackScreen('/bread/0b9d3a52-7f0e-4c1a-9a3c-2f6e5d1c8b77');

    expect(mockCapture).toHaveBeenCalledWith('export', { format: 'csv', scope: 'all', count: 3 });
    expect(mockScreen).toHaveBeenCalledWith('/bread/:id');
  });

  it('stops sending after the user opts out and remembers it', async () => {
    const { analytics, storage } = await load(true);
    await analytics.initAnalytics();
    await analytics.setAnalyticsEnabled(false);
    analytics.trackEvent('bread_deleted');

    expect(mockOptOut).toHaveBeenCalled();
    expect(mockCapture).not.toHaveBeenCalled();
    expect(await storage.getItem('chlebek.analytics')).toBe('off');
  });

  it('stays off after a restart when the user opted out earlier', async () => {
    const { analytics, storage } = await load(true);
    await storage.setItem('chlebek.analytics', 'off');
    await analytics.initAnalytics();
    analytics.trackEvent('bread_deleted');

    expect(analytics.isAnalyticsEnabled()).toBe(false);
    expect(mockCapture).not.toHaveBeenCalled();
  });

  it('starts sending again after opting back in', async () => {
    const { analytics } = await load(true);
    await analytics.initAnalytics();
    await analytics.setAnalyticsEnabled(false);
    await analytics.setAnalyticsEnabled(true);
    analytics.trackEvent('bread_deleted');

    expect(mockOptIn).toHaveBeenCalled();
    expect(mockCapture).toHaveBeenCalledTimes(1);
  });
});
