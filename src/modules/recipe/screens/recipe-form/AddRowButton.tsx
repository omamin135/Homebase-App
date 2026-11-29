import Plus from 'lucide-react-native/icons/plus';
import { Pressable } from 'react-native';
import { colors, moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';

const theme = moduleTheme('recipe');

// "+ Add …" row at the bottom of a list card: accent plus icon, charcoal label.
export function AddRowButton({ label, onPress }: { label: string; onPress: () => void }) {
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
      <Plus size={20} color={theme.primary} strokeWidth={2} />
      <AppText style={{ fontWeight: '600' }}>{label}</AppText>
    </Pressable>
  );
}
