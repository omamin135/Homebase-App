import ChefHat from 'lucide-react-native/icons/chef-hat';
import { View } from 'react-native';
import { moduleTheme, radius } from '../../../core/theme';

const theme = moduleTheme('recipe');

// The Recipes module icon in its tinted well, shown at the right of module screen headers.
export function RecipeIcon() {
  return (
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.container,
      }}
    >
      <ChefHat size={22} color={theme.primary} strokeWidth={1.75} />
    </View>
  );
}
