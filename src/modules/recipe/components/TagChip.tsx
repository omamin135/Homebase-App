import Check from 'lucide-react-native/icons/check';
import { Pressable } from 'react-native';
import { colors, moduleTheme, radius } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';

const theme = moduleTheme('recipe');

type Props = { name: string; selected: boolean; onPress: () => void };

// A tag to tap on or off: 36dp pill, thin border on white; selected gets the
// container fill, a 2dp primary border and a leading check.
export function TagChip({ name, selected, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={name}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        height: 36,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        overflow: 'hidden',
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? theme.primary : colors.neutral.border.subtle,
        backgroundColor: selected ? theme.container : colors.neutral.surface.primary,
      }}
    >
      {!!selected && <Check size={14} color={theme.primary} strokeWidth={2.5} />}
      <AppText style={{ fontWeight: '500' }}>{name}</AppText>
    </Pressable>
  );
}
