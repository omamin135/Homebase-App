import Check from 'lucide-react-native/icons/check';
import { Pressable, View } from 'react-native';
import { colors, spacing } from '../../theme';
import { AppText } from './AppText';

type Props = {
  name: string;
  checked: boolean;
  /** Module primary: the checkbox. */
  accent: string;
  /** Small line under the name; hidden once checked. */
  note?: string;
  /** Short text at the right end, such as a quantity. */
  detail?: string;
  /** Thin line above the row. */
  divider: boolean;
  onToggle: () => void;
  onOpen: () => void;
};

// A row the user ticks off but can also edit: the checkbox is its own 44dp target, and the rest of the row opens
// it for editing. Checked rows turn grey and are struck through.
export function CheckItemRow({ name, checked, accent, note, detail, divider, onToggle, onOpen }: Props) {
  const hasNote = !!note && !checked;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: divider ? 1 : 0,
        borderTopColor: colors.neutral.border.subtle,
      }}
    >
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={name}
        android_ripple={{ color: colors.neutral.ripple.onLight, radius: 22 }}
        style={{ width: 44, height: 44, marginLeft: spacing.xs, alignItems: 'center', justifyContent: 'center' }}
      >
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: checked ? accent : colors.neutral.icon.muted,
            backgroundColor: checked ? accent : 'transparent',
          }}
        >
          {!!checked && <Check size={15} color={colors.neutral.surface.primary} strokeWidth={3} />}
        </View>
      </Pressable>

      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${name}`}
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{
          flex: 1,
          minHeight: 52,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          paddingVertical: spacing.sm,
          paddingLeft: spacing.xs,
          paddingRight: spacing.lg,
        }}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <AppText
            tone={checked ? 'secondary' : 'primary'}
            style={checked ? { textDecorationLine: 'line-through' } : undefined}
          >
            {name}
          </AppText>
          {!!hasNote && (
            <AppText variant="supporting" tone="secondary" style={{ fontSize: 12 }} numberOfLines={1}>
              {note}
            </AppText>
          )}
        </View>
        {!!detail && (
          <AppText variant="supporting" tone="secondary" style={{ maxWidth: 110 }} numberOfLines={1}>
            {detail}
          </AppText>
        )}
      </Pressable>
    </View>
  );
}
