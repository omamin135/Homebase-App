import { Pressable, View } from 'react-native';
import { colors, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { CardPhoto } from '../../components/CardPhoto';
import { roleLine } from '../../service';
import type { CardSummary } from '../../types';

type Props = {
  card: CardSummary;
  /** Draws the thin divider above the row (every row but the first). */
  divider: boolean;
  onPress: () => void;
};

const addedOn = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

// One card in the list: photo thumbnail, name, role and the day it was added.
export function CardRow({ card, divider, onPress }: Props) {
  const role = roleLine(card);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[card.name, role].filter(Boolean).join(', ')}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        borderTopWidth: divider ? 1 : 0,
        borderTopColor: colors.neutral.border.subtle,
      }}
    >
      <CardPhoto imageId={card.frontImageId} style={{ width: 64, height: 40, borderRadius: 6 }} iconSize={16} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
          <AppText numberOfLines={1} style={{ flex: 1, fontWeight: '600' }}>
            {card.name}
          </AppText>
          <AppText variant="supporting" tone="secondary" style={{ fontSize: 12 }}>
            {addedOn(card.createDate)}
          </AppText>
        </View>
        {role !== '' && (
          <AppText variant="supporting" tone="secondary" numberOfLines={1}>
            {role}
          </AppText>
        )}
      </View>
    </Pressable>
  );
}

/** The rows sit inside one white card, clipped to its rounded corners. */
export const listCardStyle = {
  padding: 0,
  gap: 0,
  overflow: 'hidden',
  borderRadius: radius.card,
} as const;
