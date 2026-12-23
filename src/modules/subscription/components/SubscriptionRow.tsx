import { Pressable, View } from 'react-native';
import { formatDay, type Day } from '../../../core/days';
import { categoryPalette, colors, moduleTheme, radius, spacing, type CategoryColor } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';
import { StatusId } from '../reference-ids';
import { formatMoney, periodCents, relativeDue } from '../service';
import type { Period, SubscriptionRowData } from '../types';

const theme = moduleTheme('subscription');

type Props = {
  row: SubscriptionRowData;
  /** Its category's colour (from categoryShader). */
  shades: CategoryColor;
  today: Day;
  period: Period;
  /** Draws the thin divider above the row (every row but the first). */
  divider: boolean;
  onPress: () => void;
};

// What the price column says under the amount.
function unitLine(row: SubscriptionRowData, period: Period): string {
  const per = period === 'year' ? '/yr' : '/mo';
  return row.inTrial ? `${per} after trial` : per;
}

// One subscription: a letter in its category's colour, the name, when it next
// charges (or that it is in a trial, paused or cancelled), and what it costs.
export function SubscriptionRow({ row, shades, today, period, divider, onPress }: Props) {
  const when = row.nextCharge === null ? null : `${formatDay(row.nextCharge, today)} · ${relativeDue(row.nextCharge, today)}`;
  const stopped = row.statusId === StatusId.Paused ? 'Paused' : row.statusId === StatusId.Cancelled ? 'Cancelled' : null;
  const amount = formatMoney(periodCents(row, period));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[row.name, row.inTrial ? 'free trial' : stopped, when, `${amount} ${unitLine(row, period)}`]
        .filter(Boolean)
        .join(', ')}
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
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: radius.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: shades.container,
        }}
      >
        <AppText style={{ fontSize: 16, fontWeight: '700', color: shades.primary }}>
          {row.name.slice(0, 1).toUpperCase()}
        </AppText>
      </View>

      <View style={{ flex: 1, gap: 3 }}>
        <AppText numberOfLines={1} style={{ fontWeight: '600', opacity: stopped ? 0.6 : 1 }}>
          {row.name}
        </AppText>
        {row.inTrial && row.nextCharge !== null ? (
          <View
            style={{
              alignSelf: 'flex-start',
              height: 22,
              justifyContent: 'center',
              paddingHorizontal: spacing.sm,
              borderRadius: radius.pill,
              backgroundColor: categoryPalette.amber.container,
            }}
          >
            <AppText variant="supporting" style={{ fontSize: 12, fontWeight: '500' }}>
              Trial ends {formatDay(row.nextCharge, today)}
            </AppText>
          </View>
        ) : (
          <AppText variant="supporting" tone="secondary" numberOfLines={1}>
            {when === null ? (
              stopped
            ) : (
              <>
                {formatDay(row.nextCharge as Day, today)} ·{' '}
                <AppText
                  variant="supporting"
                  style={{ color: row.dueSoon ? theme.primary : colors.neutral.text.secondary, fontWeight: row.dueSoon ? '600' : '400' }}
                >
                  {relativeDue(row.nextCharge as Day, today)}
                </AppText>
              </>
            )}
          </AppText>
        )}
      </View>

      <View style={{ alignItems: 'flex-end', gap: 2 }}>
        <AppText style={{ fontWeight: '500', opacity: stopped ? 0.6 : 1 }}>{amount}</AppText>
        <AppText variant="supporting" tone="secondary" style={{ fontSize: 12 }}>
          {unitLine(row, period)}
        </AppText>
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
