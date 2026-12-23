import ShoppingCart from 'lucide-react-native/icons/shopping-cart';
import { View } from 'react-native';
import { moduleTheme, radius } from '../../../../core/theme';

const theme = moduleTheme('shopping');

// The Shopping module icon in its tinted well, at the right of the screen header.
export function ShoppingIcon() {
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
      <ShoppingCart size={22} color={theme.primary} strokeWidth={1.75} />
    </View>
  );
}
