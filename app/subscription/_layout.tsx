import { Stack } from 'expo-router';
import { colors } from '../../src/core/theme';

// The Subscriptions module is one tab with its own stack: the overview, the full
// list, the form, and the detail screen. Back navigation stays inside the module.
export default function SubscriptionLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.neutral.background.primary },
      }}
    />
  );
}
