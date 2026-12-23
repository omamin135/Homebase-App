import { View } from 'react-native';
import { radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import { PillTabs } from '../../../../core/ui/components/PillTabs';
import type { ShadeOf } from '../../components/categoryShades';
import { formatMoney } from '../../service';
import type { Period, SpendingOverview } from '../../types';

type Props = {
  overview: SpendingOverview;
  period: Period;
  onPeriodChange: (period: Period) => void;
  /** Colour of each category (from categoryShader). */
  shadeOf: ShadeOf;
};

const countLine = ({ activeCount, trialCount }: SpendingOverview) =>
  [
    `${activeCount} active`,
    trialCount > 0 ? `${trialCount} free ${trialCount === 1 ? 'trial' : 'trials'}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

// The top of the main page: what active subscriptions cost per month or year,
// split by category as a bar with a legend underneath. Free trials aren't counted.
export function SpendingCard({ overview, period, onPeriodChange, shadeOf }: Props) {
  const hasSpend = overview.totalCents > 0;
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md }}>
        <AppText variant="supporting" tone="secondary" style={{ flex: 1 }}>
          {countLine(overview)}
        </AppText>
        <PillTabs tabs={PERIODS} value={period} onChange={onPeriodChange} />
      </View>

      <AppText variant="numeric" style={{ fontSize: 32 }}>
        {formatMoney(overview.totalCents)}
        <AppText tone="secondary"> / {period === 'year' ? 'year' : 'month'}</AppText>
      </AppText>

      {!!hasSpend && (
        <>
          <View style={{ flexDirection: 'row', height: 10, gap: 2, borderRadius: radius.pill, overflow: 'hidden' }}>
            {overview.categories.map((c) => (
              <View key={c.categoryId ?? 'other'} style={{ flex: c.share, backgroundColor: shadeOf(c.categoryId).primary }} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm }}>
            {overview.categories.map((c) => (
              <View
                key={c.categoryId ?? 'other'}
                style={{ width: '50%', flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingRight: spacing.md }}
              >
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: shadeOf(c.categoryId).primary }} />
                <AppText variant="supporting" numberOfLines={1} style={{ flex: 1 }}>
                  {c.name}
                </AppText>
                <AppText variant="supporting" style={{ fontWeight: '500' }}>
                  {formatMoney(c.cents)}
                </AppText>
              </View>
            ))}
          </View>
        </>
      )}
    </Card>
  );
}

const PERIODS: { value: Period; label: string }[] = [
  { value: 'month', label: 'Monthly' },
  { value: 'year', label: 'Yearly' },
];
