import Luggage from 'lucide-react-native/icons/luggage';
import { View } from 'react-native';
import { moduleTheme, radius } from '../../../core/theme';

const theme = moduleTheme('travel');

// The Travel module icon in its tinted well, at the right of the module's screen headers.
export function TravelIcon() {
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
      <Luggage size={22} color={theme.primary} strokeWidth={1.75} />
    </View>
  );
}
