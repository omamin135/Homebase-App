import { useRouter } from 'expo-router';
import { useAtom } from 'jotai';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Plus from 'lucide-react-native/icons/plus';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { periodAtom, sortOrderAtom } from '../../atoms';
import { categoryShader } from '../../components/categoryShades';
import { SubscriptionIcon } from '../../components/SubscriptionIcon';
import { SubscriptionRow, listCardStyle } from '../../components/SubscriptionRow';
import { useSubscriptions } from '../../hooks/useSubscriptions';
import { isActive, sortRows, spendingOverview } from '../../service';
import type { SortOrder } from '../../types';
import { SpendingCard } from './SpendingCard';

const theme = moduleTheme('subscription');

// The module's main page: what active subscriptions cost (by category), then
// every active one with its next charge, sorted by date or by cost.
export function SubscriptionOverviewScreen() {
  const router = useRouter();
  const { data, loading, error } = useSubscriptions();
  const [period, setPeriod] = useAtom(periodAtom);
  const [sortOrder, setSortOrder] = useAtom(sortOrderAtom);

  const rows = useMemo(() => data?.rows ?? [], [data]);
  const shadeOf = useMemo(() => categoryShader(data?.categories ?? []), [data]);
  const overview = useMemo(() => spendingOverview(rows, period), [rows, period]);
  const active = useMemo(() => sortRows(rows.filter(isActive), sortOrder), [rows, sortOrder]);

  const add = () => router.push('/subscription/new');
  const open = (id: string) => router.push({ pathname: '/subscription/[id]', params: { id } });

  return (
    <Screen title="Subscriptions" back trailing={<HeaderActions onAdd={add} />}>
      {!!error && <AppText tone="danger">Could not load your subscriptions. {error}</AppText>}

      {!!data && rows.length === 0 && !loading && (
        <Card>
          <AppText variant="sectionHeading">Add your first subscription</AppText>
          <AppText variant="supporting" tone="secondary">
            Track what you pay for, when it next charges, and what it all adds up to each month.
          </AppText>
          <Button label="Add subscription" color={theme.primary} onPress={add} />
        </Card>
      )}

      {!!data && rows.length > 0 && (
        <>
          <SpendingCard overview={overview} period={period} onPeriodChange={setPeriod} shadeOf={shadeOf} />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs }}>
            <AppText variant="sectionHeading">Your subscriptions</AppText>
            <SortPills value={sortOrder} onChange={setSortOrder} />
          </View>

          <Card style={listCardStyle}>
            {active.length === 0 && (
              <AppText tone="secondary" style={{ padding: spacing.lg }}>
                Nothing active right now.
              </AppText>
            )}
            {active.map((row, index) => (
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
            <Pressable
              onPress={() => router.push('/subscription/all')}
              accessibilityRole="link"
              android_ripple={{ color: colors.neutral.ripple.onLight }}
              style={{
                minHeight: 44,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: spacing.xs,
                borderTopWidth: 1,
                borderTopColor: colors.neutral.border.subtle,
              }}
            >
              <AppText variant="supporting" style={{ fontWeight: '500' }}>
                {rows.length > active.length
                  ? `See all ${rows.length}, with ${rows.length - active.length} paused or cancelled`
                  : `See all ${rows.length}`}
              </AppText>
              <ChevronRight size={16} color={colors.neutral.text.primary} strokeWidth={2} />
            </Pressable>
          </Card>
        </>
      )}
    </Screen>
  );
}

// The header's right end: an add button, then the module icon.
function HeaderActions({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      <Pressable
        onPress={onAdd}
        accessibilityRole="button"
        accessibilityLabel="Add subscription"
        android_ripple={{ color: colors.neutral.ripple.onDark }}
        style={{
          width: 40,
          height: 40,
          borderRadius: radius.pill,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.primary,
        }}
      >
        <Plus size={20} color={colors.neutral.surface.primary} strokeWidth={2.25} />
      </Pressable>
      <SubscriptionIcon />
    </View>
  );
}

const SORTS: { value: SortOrder; label: string }[] = [
  { value: 'due', label: 'Next due' },
  { value: 'cost', label: 'Cost' },
];

// Small pills that reorder the list. The selected one takes the module container tint.
function SortPills({ value, onChange }: { value: SortOrder; onChange: (s: SortOrder) => void }) {
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: spacing.xs }}>
      {SORTS.map((s) => {
        const selected = s.value === value;
        return (
          <Pressable
            key={s.value}
            onPress={() => onChange(s.value)}
            accessibilityRole="tab"
            accessibilityLabel={`Sort by ${s.label.toLowerCase()}`}
            accessibilityState={{ selected }}
            android_ripple={{ color: colors.neutral.ripple.onLight }}
            hitSlop={{ top: 6, bottom: 6 }}
            style={{
              height: 32,
              paddingHorizontal: spacing.md,
              justifyContent: 'center',
              borderRadius: radius.pill,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: selected ? theme.container : colors.neutral.border.subtle,
              backgroundColor: selected ? theme.container : 'transparent',
            }}
          >
            <AppText
              variant="supporting"
              tone={selected ? 'primary' : 'secondary'}
              style={{ fontWeight: selected ? '600' : '500' }}
            >
              {s.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
