import Plus from 'lucide-react-native/icons/plus';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';

const theme = moduleTheme('recipe');

// Dashed button under the form's cards. On a recipe without components it
// explains itself, since the first tap splits the recipe into parts.
export function AddComponentButton({ firstSplit, onPress }: { firstSplit: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        minHeight: 56,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.card,
        overflow: 'hidden',
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.neutral.icon.muted,
        backgroundColor: theme.subtle,
      }}
    >
      <Plus size={20} color={theme.primary} strokeWidth={2} />
      <View style={{ flex: 1, gap: 2 }}>
        <AppText style={{ fontWeight: '600' }}>Add component</AppText>
        {!!firstSplit && (
          <AppText variant="supporting" tone="secondary">
            Split this recipe into parts, like the chicken and the sauce.
          </AppText>
        )}
      </View>
    </Pressable>
  );
}
