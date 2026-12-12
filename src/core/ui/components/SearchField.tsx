import Search from 'lucide-react-native/icons/search';
import SlidersHorizontal from 'lucide-react-native/icons/sliders-horizontal';
import X from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../theme';
import { AppText } from './AppText';

const FILTER_WIDTH = 48;

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  /** Module accent set: focus border, and the active filter button's tint and badge. */
  accent: { primary: string; container: string };
  /** Shows a filter button at the right end of the field. */
  onFilter?: () => void;
  /** Number of active filters: tints the filter button and shows a count badge. */
  filterCount?: number;
};

// Search input with a leading search icon and a clear button once there is text,
// and optionally a filter button at its right end. Same fill, border and focus
// treatment as the text fields.
export function SearchField({ value, onChangeText, placeholder, accent, onFilter, filterCount = 0 }: Props) {
  const [focused, setFocused] = useState(false);
  const hasFilter = onFilter !== undefined;
  const filtering = filterCount > 0;
  const filterOffset = hasFilter ? FILTER_WIDTH : 0;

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
            paddingRight: 44 + filterOffset,
            color: colors.neutral.text.primary,
            backgroundColor: focused ? colors.neutral.surface.primary : colors.neutral.background.secondary,
            borderWidth: 1,
            borderColor: focused ? accent.primary : colors.neutral.border.subtle,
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
            right: filterOffset,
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
      {!!hasFilter && (
        <Pressable
          onPress={onFilter}
          accessibilityRole="button"
          accessibilityLabel={filtering ? `Filter by tags, ${filterCount} on` : 'Filter by tags'}
          android_ripple={{ color: colors.neutral.ripple.onLight }}
          style={{
            position: 'absolute',
            right: 0,
            width: FILTER_WIDTH,
            height: 44,
            borderLeftWidth: 1,
            borderLeftColor: colors.neutral.border.subtle,
            borderTopRightRadius: radius.md,
            borderBottomRightRadius: radius.md,
            overflow: 'hidden',
            backgroundColor: filtering ? accent.container : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SlidersHorizontal
            size={20}
            color={filtering ? accent.primary : colors.neutral.text.primary}
            strokeWidth={1.75}
          />
          {!!filtering && (
            <View
              style={{
                position: 'absolute',
                top: 5,
                right: 5,
                minWidth: 16,
                height: 16,
                paddingHorizontal: 4,
                borderRadius: radius.pill,
                backgroundColor: accent.primary,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppText tone="inverse" style={{ fontSize: 10, lineHeight: 12, fontWeight: '700' }}>
                {filterCount}
              </AppText>
            </View>
          )}
        </Pressable>
      )}
    </View>
  );
}
