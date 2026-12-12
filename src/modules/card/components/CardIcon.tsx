import Contact from 'lucide-react-native/icons/contact';
import { View } from 'react-native';
import { moduleTheme, radius } from '../../../core/theme';

const theme = moduleTheme('card');

// The Cards module icon in its tinted well, shown at the right of module screen headers.
export function CardIcon() {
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
      <Contact size={22} color={theme.primary} strokeWidth={1.75} />
    </View>
  );
}
