import { Stack } from 'expo-router';
import { colors } from '../../src/core/theme';

// The Travel module is one tab with its own stack, so back navigation stays inside
// the module like every other module.
export default function TravelLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.neutral.background.primary },
      }}
    />
  );
}
