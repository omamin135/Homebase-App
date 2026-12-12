import { Stack } from 'expo-router';
import { colors } from '../../src/core/theme';

// The Cards module is one tab with its own stack: the list, the new-card form,
// and the detail and edit screens. Back navigation stays inside the module.
export default function CardLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.neutral.background.primary },
      }}
    />
  );
}
