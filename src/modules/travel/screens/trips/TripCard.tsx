import { Pressable, View } from 'react-native';
import type { Day } from '../../../../core/days';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import { listSizes, progressLine, tripCountdown, tripDates } from '../../service';
import type { TripSummary } from '../../types';

const theme = moduleTheme('travel');

type Props = { trip: TripSummary; today: Day; past?: boolean; onPress: () => void };

// One trip: name, dates and how far along packing is. A past trip only shows
// how long its lists were.
export function TripCard({ trip, today, past, onPress }: Props) {
  const countdown = tripCountdown(trip, today);
  const packed = trip.packingCount === 0 ? 0 : trip.packedCount / trip.packingCount;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: colors.neutral.ripple.onLight, foreground: true }}
      style={{ borderRadius: radius.card, overflow: 'hidden' }}
    >
      <Card style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <AppText variant="sectionHeading" numberOfLines={1} style={{ flex: 1 }}>
            {trip.name}
          </AppText>
          {countdown !== '' && (
            <AppText variant="supporting" style={{ color: theme.primary, fontWeight: '600' }}>
              {countdown}
            </AppText>
          )}
        </View>
        <AppText variant="supporting" tone="secondary">
          {tripDates(trip, today)}
        </AppText>
        {!past && (
          <View
            style={{
              height: 6,
              borderRadius: radius.pill,
              overflow: 'hidden',
              backgroundColor: colors.neutral.background.secondary,
            }}
          >
            <View
              style={{ width: `${packed * 100}%`, height: 6, borderRadius: radius.pill, backgroundColor: theme.primary }}
            />
          </View>
        )}
        <AppText variant="supporting" tone="secondary">
          {past ? listSizes(trip) : progressLine(trip)}
        </AppText>
      </Card>
    </Pressable>
  );
}
