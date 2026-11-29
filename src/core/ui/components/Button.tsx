import { Pressable, type PressableProps } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { AppText } from './AppText';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  /**
   * `filled` (default): the main action, a solid pill in `color`.
   * `secondary`: a neutral white pill with a thin border and the label in `color`.
   */
  variant?: 'filled' | 'secondary';
  /** Module accent or semantic color. Defaults to charcoal. */
  color?: string;
};

export function Button({
  label,
  variant = 'filled',
  color = colors.neutral.text.primary,
  disabled,
  style,
  ...rest
}: Props) {
  const filled = variant === 'filled';

  return (
    <Pressable
      disabled={disabled}
      android_ripple={{ color: filled ? colors.neutral.ripple.onDark : colors.neutral.ripple.onLight }}
      style={(state) => [
        {
          // Clips the ripple to the pill shape.
          overflow: 'hidden',
          alignItems: 'center',
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.xl,
          borderRadius: radius.pill,
          backgroundColor: filled ? color : colors.neutral.surface.primary,
          // Both variants have a 1dp border, so they are the same height side by side.
          borderWidth: 1,
          borderColor: filled ? color : colors.neutral.border.subtle,
          opacity: disabled ? 0.5 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <AppText
        tone={filled ? 'inverse' : 'primary'}
        style={[{ fontWeight: '500' }, !filled && { color }]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
