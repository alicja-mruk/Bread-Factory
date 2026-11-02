export const loadPostHog = () => import('posthog-react-native').then((module) => module.PostHog);
