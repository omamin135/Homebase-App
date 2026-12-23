import Check from 'lucide-react-native/icons/check';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import type { ShoppingItem } from '../../types';

const theme = moduleTheme('shopping');

type Props = {
  item: ShoppingItem;
  /** Thin line above the row. */
  divider: boolean;
  onToggle: () => void;
  onOpen: () => void;
};

// One item: the checkbox is its own 44dp target, and the rest of the row opens
// the item for editing. Checked items turn grey and are struck through.
export function ItemRow({ item, divider, onToggle, onOpen }: Props) {
  const checked = item.isChecked;
  const hasNote = !!item.note && !checked;
  const hasQuantity = !!item.quantity;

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
        accessibilityLabel={item.name}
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
            borderColor: checked ? theme.primary : colors.neutral.icon.muted,
            backgroundColor: checked ? theme.primary : 'transparent',
          }}
        >
          {!!checked && <Check size={15} color={colors.neutral.surface.primary} strokeWidth={3} />}
        </View>
      </Pressable>

      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${item.name}`}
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
            {item.name}
          </AppText>
          {!!hasNote && (
            <AppText variant="supporting" tone="secondary" style={{ fontSize: 12 }} numberOfLines={1}>
              {item.note}
            </AppText>
          )}
        </View>
        {!!hasQuantity && (
          <AppText variant="supporting" tone="secondary" style={{ maxWidth: 110 }} numberOfLines={1}>
            {item.quantity}
          </AppText>
        )}
      </Pressable>
    </View>
  );
}
