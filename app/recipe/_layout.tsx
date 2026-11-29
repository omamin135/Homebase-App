import { Stack } from 'expo-router';
import { colors } from '../../src/core/theme';

// The Recipes module is one tab with its own stack: the list, the new-recipe
// form, and the detail and edit screens. Back navigation stays inside the module.
export default function RecipeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.neutral.background.primary },
      }}
    />
  );
}
