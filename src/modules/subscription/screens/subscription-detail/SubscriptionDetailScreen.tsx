import { useLocalSearchParams, useRouter } from 'expo-router';
import Pencil from 'lucide-react-native/icons/pencil';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { formatDay, type Day } from '../../../../core/days';
import { categoryPalette, colors, moduleTheme, radius, spacing, type CategoryColor } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { ConfirmDialog } from '../../../../core/ui/components/ConfirmDialog';
import { Screen } from '../../../../core/ui/components/Screen';
import { categoryShader } from '../../components/categoryShades';
import { DateSheet } from '../../components/DateSheet';
import { SubscriptionIcon } from '../../components/SubscriptionIcon';
import { useChangeStatus } from '../../hooks/useChangeStatus';
import { useDeleteSubscription } from '../../hooks/useDeleteSubscription';
import { useSubscription } from '../../hooks/useSubscription';
import { StatusId } from '../../reference-ids';
import { formatMoney, priceSuffix, relativeDue, repeatLabel } from '../../service';
import type { SubscriptionRowData } from '../../types';

const theme = moduleTheme('subscription');

// One subscription: what it costs and when it next charges, its billing
// details, and pause, cancel, resume and delete.
export function SubscriptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, loading, error, reload } = useSubscription(id);
  const { pause, cancel, resume, changing } = useChangeStatus();
  const [resuming, setResuming] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { remove, deleting } = useDeleteSubscription();

  const edit = () => router.push({ pathname: '/subscription/[id]/edit', params: { id } });

  const change = async (action: () => Promise<boolean>) => {
    if (await action()) await reload();
  };

  const deleteIt = async (name: string) => {
    const deleted = await remove(id, name);
    setConfirmingDelete(false);
    if (!deleted) return;
    if (router.canGoBack()) router.back();
    else router.replace('/subscription');
  };

  const row = data?.row;
  if (!data || !row) {
    return (
      <Screen title={loading ? '' : 'Subscription'} back trailing={<SubscriptionIcon />}>
        {!!error && <AppText tone="danger">Could not load the subscription. {error}</AppText>}
        {!loading && !error && (
          <Card>
            <AppText variant="sectionHeading">Subscription not found</AppText>
            <AppText variant="supporting" tone="secondary">
              It may have been deleted.
            </AppText>
          </Card>
        )}
      </Screen>
    );
  }

  const active = row.statusId === StatusId.Active;
  const shades = categoryShader(data.categories)(row.categoryId);

  return (
    <Screen title={row.name} back trailing={<HeaderActions onEdit={edit} />}>
      {!!error && <AppText tone="danger">Could not refresh the subscription. {error}</AppText>}

      <SummaryCard row={row} shades={shades} today={data.today} />
      <BillingCard row={row} shades={shades} today={data.today} />

      {row.notes !== '' && (
        <Card>
          <AppText variant="sectionHeading">Notes</AppText>
          <AppText selectable>{row.notes}</AppText>
        </Card>
      )}

      {active ? (
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Button
            label="Pause"
            variant="secondary"
            disabled={changing}
            onPress={() => void change(() => pause(id))}
            style={{ flex: 1 }}
          />
          <Button
            label="Mark cancelled"
            variant="secondary"
            disabled={changing}
            onPress={() => void change(() => cancel(id))}
            style={{ flex: 1 }}
          />
        </View>
      ) : (
        <Button
          label={row.statusId === StatusId.Paused ? 'Resume' : 'Subscribe again'}
          color={theme.primary}
          disabled={changing}
          onPress={() => setResuming(true)}
        />
      )}

      <Button
        label="Delete subscription"
        variant="secondary"
        color={colors.semantic.danger.primary}
        onPress={() => setConfirmingDelete(true)}
      />

      <DateSheet
        visible={resuming}
        title="Next charge date"
        value=""
        today={data.today}
        onPick={(day) => {
          setResuming(false);
          void change(() => resume(id, day));
        }}
        onClose={() => setResuming(false)}
      />
      <ConfirmDialog
        visible={confirmingDelete}
        title="Delete this subscription?"
        message={
          <>
            <AppText tone="secondary" style={{ fontWeight: 'bold' }}>
              {row.name}
            </AppText>{' '}
            will be deleted permanently. This can’t be undone. To stop tracking it but keep it, mark it cancelled instead.
          </>
        }
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
        destructive
        busy={deleting}
        onConfirm={() => void deleteIt(row.name)}
        onCancel={() => setConfirmingDelete(false)}
      />
    </Screen>
  );
}

// The header's right end: one edit button for the whole record, then the module icon.
function HeaderActions({ onEdit }: { onEdit: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel="Edit subscription"
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{ width: 40, height: 40, borderRadius: radius.pill, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}
      >
        <Pencil size={20} color={theme.primary} strokeWidth={1.75} />
      </Pressable>
      <SubscriptionIcon />
    </View>
  );
}

// What the chip under the price says.
function statusLine(row: SubscriptionRowData, today: Day): string {
  if (row.statusId === StatusId.Paused) return 'Paused';
  if (row.statusId === StatusId.Cancelled) return 'Cancelled';
  if (row.nextCharge === null) return '';
  const when = `${formatDay(row.nextCharge, today)} · ${relativeDue(row.nextCharge, today)}`;
  return row.inTrial ? `Trial ends ${when}` : `Next charge ${when}`;
}

// The letter in its category colour, the price, and when it next charges.
function SummaryCard({ row, shades, today }: { row: SubscriptionRowData; shades: CategoryColor; today: Day }) {
  const active = row.statusId === StatusId.Active;
  const chipFill = !active ? colors.neutral.background.secondary : row.inTrial ? categoryPalette.amber.container : theme.subtle;
  const chipBorder = !active ? colors.neutral.border.subtle : row.inTrial ? categoryPalette.amber.container : theme.container;
  return (
    <Card style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: radius.md + 4,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: shades.container,
        }}
      >
        <AppText style={{ fontSize: 24, fontWeight: '700', color: shades.primary }}>
          {row.name.slice(0, 1).toUpperCase()}
        </AppText>
      </View>
      <AppText variant="numeric" style={{ fontSize: 32 }}>
        {formatMoney(row.priceCents)}
        <AppText tone="secondary"> {priceSuffix(row.intervalCount, row.intervalUnitId)}</AppText>
      </AppText>
      <View
        style={{
          paddingHorizontal: spacing.md,
          paddingVertical: 5,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderColor: chipBorder,
          backgroundColor: chipFill,
        }}
      >
        <AppText variant="supporting" style={{ fontWeight: '500' }}>
          {statusLine(row, today)}
        </AppText>
      </View>
    </Card>
  );
}

function DetailRow({ label, children, first }: { label: string; children: ReactNode; first?: boolean }) {
  return (
    <View
      style={{
        minHeight: 44,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.md,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.neutral.border.subtle,
      }}
    >
      <AppText tone="secondary">{label}</AppText>
      {children}
    </View>
  );
}

function BillingCard({ row, shades, today }: { row: SubscriptionRowData; shades: CategoryColor; today: Day }) {
  return (
    <Card style={{ gap: 0 }}>
      <AppText variant="sectionHeading" style={{ marginBottom: spacing.sm }}>
        Billing
      </AppText>
      <DetailRow label="Repeats" first>
        <AppText>{repeatLabel(row.intervalCount, row.intervalUnitId)}</AppText>
      </DetailRow>
      {row.nextCharge !== null && (
        <DetailRow label={row.inTrial ? 'First charge' : 'Next charge'}>
          <AppText>{formatDay(row.nextCharge, today)}</AppText>
        </DetailRow>
      )}
      <DetailRow label="Per year">
        <AppText>{formatMoney(row.yearlyCents)}</AppText>
      </DetailRow>
      {row.paymentMethod !== '' && (
        <DetailRow label="Paid with">
          <AppText numberOfLines={1} style={{ flexShrink: 1 }}>
            {row.paymentMethod}
          </AppText>
        </DetailRow>
      )}
      <DetailRow label="Category">
        {row.categoryName === null ? (
          <AppText tone="secondary">None</AppText>
        ) : (
          <View
            style={{
              height: 26,
              justifyContent: 'center',
              paddingHorizontal: spacing.sm + 2,
              borderRadius: radius.pill,
              backgroundColor: shades.container,
            }}
          >
            <AppText variant="supporting" style={{ fontWeight: '500' }}>
              {row.categoryName}
            </AppText>
          </View>
        )}
      </DetailRow>
    </Card>
  );
}
