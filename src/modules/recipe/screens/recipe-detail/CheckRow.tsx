import Check from 'lucide-react-native/icons/check';
import type { ReactNode } from 'react';
import { Pressable, View, type ViewStyle } from 'react-native';
import { colors, moduleTheme, spacing } from '../../../../core/theme';

const theme = moduleTheme('recipe');

type Props = {
  checked: boolean;
  onToggle: () => void;
  /** What screen readers announce for the row. */
  label: string;
  children: ReactNode;
  style?: ViewStyle;
};

// A checklist row ticked off while cooking: a leading checkbox in the module
// primary, and the whole row is the tap target. The children style themselves
// for the checked state (secondary grey, struck through).
export function CheckRow({ checked, onToggle, label, children, style }: Props) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{ flexDirection: 'row', gap: spacing.md, ...style }}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 6,
          borderWidth: 2,
          borderColor: theme.primary,
          backgroundColor: checked ? theme.primary : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {!!checked && <Check size={16} color={colors.neutral.surface.primary} strokeWidth={3} />}
      </View>
      {children}
    </Pressable>
  );
}
