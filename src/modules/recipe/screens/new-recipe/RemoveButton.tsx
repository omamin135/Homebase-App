import X from 'lucide-react-native/icons/x';
import { Pressable } from 'react-native';
import { colors, radius } from '../../../../core/theme';

// Round 44dp "remove" button with a muted X, used at the end of form rows.
export function RemoveButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        width: 44,
        height: 44,
        borderRadius: radius.pill,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <X size={20} color={colors.neutral.icon.muted} strokeWidth={1.75} />
    </Pressable>
  );
}
