import Search from 'lucide-react-native/icons/search';
import X from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { colors, moduleTheme, radius, spacing, typography } from '../../../../core/theme';

const theme = moduleTheme('recipe');

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

// Search input with a leading search icon and a clear button once there is text.
// Same fill, border and focus treatment as the text fields.
export function SearchField({ value, onChangeText, placeholder }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={{ justifyContent: 'center' }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        placeholderTextColor={colors.neutral.text.secondary}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          typography.body,
          {
            height: 44,
            paddingVertical: 0,
            paddingLeft: 40,
            paddingRight: 44,
            color: colors.neutral.text.primary,
            backgroundColor: focused ? colors.neutral.surface.primary : colors.neutral.background.secondary,
            borderWidth: 1,
            borderColor: focused ? theme.primary : colors.neutral.border.subtle,
            borderRadius: radius.md,
          },
        ]}
      />
      <View pointerEvents="none" style={{ position: 'absolute', left: spacing.md }}>
        <Search size={20} color={colors.neutral.icon.muted} strokeWidth={1.75} />
      </View>
      {value !== '' && (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          android_ripple={{ color: colors.neutral.ripple.onLight }}
          style={{
            position: 'absolute',
            right: 0,
            width: 44,
            height: 44,
            borderRadius: radius.pill,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={18} color={colors.neutral.icon.muted} strokeWidth={2} />
        </Pressable>
      )}
    </View>
  );
}
