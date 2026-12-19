import type { LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { colors, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';

type Props = {
  label: string;
  /** Shown in the field; null shows the placeholder. */
  value: string | null;
  placeholder: string;
  icon: LucideIcon;
  error?: string;
  onPress: () => void;
};

// Looks like a text field with a trailing icon; tapping it opens a sheet to choose from.
export function PickerField({ label, value, placeholder, icon: Icon, error, onPress }: Props) {
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="supporting" style={{ fontWeight: '500' }}>
        {label}
      </AppText>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value ?? 'not set'}`}
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{
          height: 44,
          overflow: 'hidden',
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          paddingHorizontal: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: error ? colors.semantic.danger.primary : colors.neutral.border.subtle,
          backgroundColor: colors.neutral.background.secondary,
        }}
      >
        <AppText tone={value === null ? 'secondary' : 'primary'} numberOfLines={1} style={{ flex: 1 }}>
          {value ?? placeholder}
        </AppText>
        <Icon size={20} color={colors.neutral.icon.muted} strokeWidth={1.75} />
      </Pressable>
      {!!error && (
        <AppText variant="supporting" tone="danger">
          {error}
        </AppText>
      )}
    </View>
  );
}
