import { useRouter } from 'expo-router';
import { useAtomValue } from 'jotai';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { SearchField } from '../../../../core/ui/components/SearchField';
import { periodAtom } from '../../atoms';
import { categoryShader } from '../../components/categoryShades';
import { SubscriptionIcon } from '../../components/SubscriptionIcon';
import { SubscriptionRow, listCardStyle } from '../../components/SubscriptionRow';
import { useSubscriptions } from '../../hooks/useSubscriptions';
import { StatusId } from '../../reference-ids';
import { filterRows, sortRows } from '../../service';

const theme = moduleTheme('subscription');

const GROUPS = [
  { statusId: StatusId.Active, title: 'Active' },
  { statusId: StatusId.Paused, title: 'Paused' },
  { statusId: StatusId.Cancelled, title: 'Cancelled' },
];

// Every subscription, with search, grouped by status. Active ones are soonest first.
export function AllSubscriptionsScreen() {
  const router = useRouter();
  const { data, error } = useSubscriptions();
  const period = useAtomValue(periodAtom);
  const [query, setQuery] = useState('');

  const rows = useMemo(() => data?.rows ?? [], [data]);
  const shadeOf = useMemo(() => categoryShader(data?.categories ?? []), [data]);
  const shown = useMemo(() => sortRows(filterRows(rows, query), 'due'), [rows, query]);
  const open = (id: string) => router.push({ pathname: '/subscription/[id]', params: { id } });

  return (
    <Screen
      title="All subscriptions"
      back
      trailing={<SubscriptionIcon />}
      subheader={
        <SearchField value={query} onChangeText={setQuery} placeholder="Search name, category, notes" accent={theme} />
      }
    >
      {!!error && <AppText tone="danger">Could not load your subscriptions. {error}</AppText>}

      {!!data && rows.length > 0 && shown.length === 0 && (
        <AppText tone="secondary">No subscriptions match “{query.trim()}”.</AppText>
      )}

      {!!data &&
        GROUPS.map((group) => {
          const inGroup = shown.filter((r) => r.statusId === group.statusId);
          if (inGroup.length === 0) return null;
          return (
            <View key={group.statusId} style={{ gap: spacing.sm }}>
              <AppText variant="sectionHeading">
                {group.title} <AppText tone="secondary">{inGroup.length}</AppText>
              </AppText>
              <Card style={listCardStyle}>
                {inGroup.map((row, index) => (
                  <SubscriptionRow
                    key={row.id}
                    row={row}
                    shades={shadeOf(row.categoryId)}
                    today={data.today}
                    period={period}
                    divider={index > 0}
                    onPress={() => open(row.id)}
                  />
                ))}
              </Card>
            </View>
          );
        })}
    </Screen>
  );
}
