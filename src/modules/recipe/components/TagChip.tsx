import Check from 'lucide-react-native/icons/check';
import { Pressable, View } from 'react-native';
import { categoryColorAt, colors, radius } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';

// `order` is the tag's place in creation order, which decides its colour.
type Props = { name: string; order: number; selected: boolean; onPress: () => void };

// A tag to tap on or off: 36dp pill. Off: white with a thin border and a dot in
// the tag's colour. On: the tag's tint, a 2dp border in its colour and a check.
export function TagChip({ name, order, selected, onPress }: Props) {
  const shade = categoryColorAt(order);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={name}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        height: 36,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        overflow: 'hidden',
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? shade.primary : colors.neutral.border.subtle,
        backgroundColor: selected ? shade.container : colors.neutral.surface.primary,
      }}
    >
      {selected ? (
        <Check size={14} color={shade.primary} strokeWidth={2.5} />
      ) : (
        <View style={{ width: 8, height: 8, borderRadius: radius.pill, backgroundColor: shade.primary }} />
      )}
      <AppText style={{ fontWeight: '500' }}>{name}</AppText>
    </Pressable>
  );
}
