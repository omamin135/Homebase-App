import Plus from 'lucide-react-native/icons/plus';
import { Pressable } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { AppText } from './AppText';

type Props = {
  /** What it adds, e.g. "Add an item". Shown with an ellipsis. */
  label: string;
  /** Module primary: the plus icon. */
  accent: string;
  onPress: () => void;
};

// Looks like an input and opens the add sheet. Pinned under the header.
export function AddField({ label, accent, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        height: 44,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.neutral.border.subtle,
        backgroundColor: colors.neutral.background.secondary,
        overflow: 'hidden',
      }}
    >
      <Plus size={20} color={accent} strokeWidth={2.25} />
      <AppText tone="secondary">{label}…</AppText>
    </Pressable>
  );
}
