import Plus from 'lucide-react-native/icons/plus';
import { Pressable } from 'react-native';
import { colors, spacing } from '../../theme';
import { AppText } from './AppText';

type Props = {
  label: string;
  /** Module primary, for the plus icon. */
  accent: string;
  onPress: () => void;
};

// "+ Add …" row at the bottom of a list card: accent plus icon, charcoal label.
export function AddRowButton({ label, accent, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        height: 44,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.xs,
        borderTopWidth: 1,
        borderTopColor: colors.neutral.border.subtle,
      }}
    >
      <Plus size={20} color={accent} strokeWidth={2} />
      <AppText style={{ fontWeight: '600' }}>{label}</AppText>
    </Pressable>
  );
}
