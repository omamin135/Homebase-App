import ChefHat from 'lucide-react-native/icons/chef-hat';
import { View } from 'react-native';
import { moduleTheme, spacing } from '../../../../core/theme';

const theme = moduleTheme('recipe');

// The area across the top of the detail screen. Recipes have no photo yet, so
// this is the no-photo treatment: the module's subtle tint with the module
// icon large and faint. A photo replaces it once recipes can have one.
export function RecipeHero() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        // Centre the icon in the part of the area below the header row.
        paddingTop: spacing.xxl + spacing.lg,
        backgroundColor: theme.subtle,
      }}
    >
      <ChefHat size={96} color={theme.primary} strokeWidth={1.25} opacity={0.35} />
    </View>
  );
}
