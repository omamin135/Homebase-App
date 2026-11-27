import { useState } from 'react';
import { TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { colors, moduleTheme, radius, spacing, typography } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';

const theme = moduleTheme('recipe');

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  /** Hide the visible label; screen readers still announce it. */
  hideLabel?: boolean;
  /** A message is shown under the field; `true` only marks the border. */
  error?: string | boolean;
  style?: StyleProp<ViewStyle>;
};

// Label, input and inline error. The border turns the module accent while focused.
export function TextField({ label, hideLabel, error, style, multiline, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const borderColor = error
    ? colors.semantic.danger.primary
    : focused
      ? theme.primary
      : colors.neutral.border.subtle;

  return (
    <View style={[{ gap: spacing.xs }, style]}>
      {!hideLabel && (
        <AppText variant="supporting" style={{ fontWeight: '500' }}>
          {label}
        </AppText>
      )}
      <TextInput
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
