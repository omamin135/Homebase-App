import { useState, type ComponentRef, type Ref } from 'react';
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';
import { AppText } from './AppText';


type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Module primary: the border colour while focused. */
  accent: string;
  /** Hide the visible label; screen readers still announce it. */
  hideLabel?: boolean;
  /** A message is shown under the field; `true` only marks the border. */
  error?: string | boolean;
  style?: StyleProp<ViewStyle>;
  /** The input itself, e.g. to focus it again (react-hook-form's `field.ref`). */
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

// Label, input and inline error. The border turns the module accent while focused.
export function TextField({ label, accent, hideLabel, error, style, multiline, onFocus, onBlur, ref, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const borderColor = error
    ? colors.semantic.danger.primary
    : focused
      ? accent
      : colors.neutral.border.subtle;

  return (
    <View style={[{ gap: spacing.xs }, style]}>
      {!hideLabel && (
        <AppText variant="supporting" style={{ fontWeight: '500' }}>
          {label}
        </AppText>
      )}
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={colors.neutral.text.secondary}
        multiline={multiline}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          typography.body,
          {
            color: colors.neutral.text.primary,
            backgroundColor: focused ? colors.neutral.surface.primary : colors.neutral.background.secondary,
            borderWidth: 1,
            borderColor,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
          },
          multiline
            ? { minHeight: 88, paddingVertical: spacing.md, textAlignVertical: 'top' }
            : { height: 44, paddingVertical: 0 },
        ]}
        {...rest}
      />
      {typeof error === 'string' && error !== '' && (
        <AppText variant="supporting" tone="danger">
          {error}
        </AppText>
      )}
    </View>
  );
}
