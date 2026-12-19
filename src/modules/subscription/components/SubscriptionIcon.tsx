import CreditCard from 'lucide-react-native/icons/credit-card';
import { View } from 'react-native';
import { moduleTheme, radius } from '../../../core/theme';

const theme = moduleTheme('subscription');

// The Subscriptions module icon in its tinted well, at the right of module screen headers.
export function SubscriptionIcon() {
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
      <CreditCard size={22} color={theme.primary} strokeWidth={1.75} />
    </View>
  );
}
