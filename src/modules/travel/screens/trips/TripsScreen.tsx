import { useRouter } from 'expo-router';
import { useState } from 'react';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { TravelIcon } from '../../components/TravelIcon';
import { TripSheet } from '../../components/TripSheet';
import { useTrips } from '../../hooks/useTrips';
import { TripCard } from './TripCard';

const theme = moduleTheme('travel');

// The module's main page: upcoming trips, a button to add one, and past trips.
export function TripsScreen() {
  const router = useRouter();
  const { data, error } = useTrips();
  const [sheet, setSheet] = useState({ open: false, openId: 0 });

  const open = (id: string) => router.push({ pathname: '/travel/[id]', params: { id } });
  const closeSheet = () => setSheet((s) => ({ ...s, open: false }));

  return (
    <Screen title="Travel" back trailing={<TravelIcon />}>
      {!!error && <AppText tone="danger">Could not load your trips. {error}</AppText>}

      {!!data && (
        <>
          {data.upcoming.length === 0 && (
            <Card>
              <AppText variant="sectionHeading">No upcoming trips</AppText>
              <AppText variant="supporting" tone="secondary">
                Add a trip to start its packing list and to-dos.
              </AppText>
            </Card>
          )}
          {data.upcoming.length > 0 && <AppText variant="sectionHeading">Upcoming</AppText>}
          {data.upcoming.map((trip) => (
            <TripCard key={trip.id} trip={trip} today={data.today} onPress={() => open(trip.id)} />
          ))}

          <Button
            label="New trip"
            color={theme.primary}
            onPress={() => setSheet((s) => ({ open: true, openId: s.openId + 1 }))}
          />

          {data.past.length > 0 && (
            <AppText variant="sectionHeading" style={{ marginTop: spacing.sm }}>
              Past
            </AppText>
          )}
          {data.past.map((trip) => (
            <TripCard key={trip.id} trip={trip} today={data.today} past onPress={() => open(trip.id)} />
          ))}

          <TripSheet
            visible={sheet.open}
            openId={sheet.openId}
            trip={null}
            today={data.today}
            copySources={data.copySources}
            onSaved={(id) => {
              closeSheet();
              open(id);
            }}
            onClose={closeSheet}
          />
        </>
      )}
    </Screen>
  );
}
