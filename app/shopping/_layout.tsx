import { Stack } from 'expo-router';
import { colors } from '../../src/core/theme';

// The Shopping module is one tab with its own stack. It has a single screen
// today (adding and editing happen in a bottom sheet), but the stack keeps back
// navigation inside the module like every other module.
export default function ShoppingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.neutral.background.primary },
      }}
    />
  );
}
