import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

type NotificationsModule = typeof import('@/lib/timers/notifications');

const loadOnAndroid = (): NotificationsModule => {
  Platform.OS = 'android';
  let loaded: NotificationsModule | undefined;
  jest.isolateModules(() => {
    loaded = require('@/lib/timers/notifications');
  });

  return loaded as NotificationsModule;
};

const scheduledTrigger = () =>
  (Notifications.scheduleNotificationAsync as jest.Mock).mock.calls[0][0].trigger;

const originalOS = Platform.OS;

beforeEach(() => jest.clearAllMocks());
afterAll(() => {
  Platform.OS = originalOS;
});

describe('allowNotifications on Android', () => {
  it('creates the channel before asking for permission', async () => {
    const { allowNotifications } = loadOnAndroid();
    await allowNotifications('Zegar wypieku');

    const channelOrder = (Notifications.setNotificationChannelAsync as jest.Mock).mock
      .invocationCallOrder[0];
    const permissionOrder = (Notifications.getPermissionsAsync as jest.Mock).mock
      .invocationCallOrder[0];
    expect(channelOrder).toBeLessThan(permissionOrder);
  });

  it('schedules on its own channel once the channel exists', async () => {
    const { allowNotifications, remindAt } = loadOnAndroid();
    await allowNotifications('Zegar wypieku');
    await remindAt('r', 1000, 'Chleb', 'Czas');

    expect(scheduledTrigger()).toMatchObject({ channelId: 'timers' });
  });

  it('still schedules on the default channel when the channel cannot be created', async () => {
    (Notifications.setNotificationChannelAsync as jest.Mock).mockRejectedValueOnce(
      new Error('NullPointerException'),
    );
    const { allowNotifications, remindAt } = loadOnAndroid();

    await expect(allowNotifications('Zegar wypieku')).resolves.toBe(true);
    await remindAt('r', 1000, 'Chleb', 'Czas');
    expect(scheduledTrigger()).not.toHaveProperty('channelId');
  });
});
