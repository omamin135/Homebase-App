import { useLocalSearchParams, useRouter } from 'expo-router';
import Calendar from 'lucide-react-native/icons/calendar';
import Pencil from 'lucide-react-native/icons/pencil';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Day } from '../../../../core/days';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AddField } from '../../../../core/ui/components/AddField';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import { CheckItemRow } from '../../../../core/ui/components/CheckItemRow';
import { ConfirmDialog } from '../../../../core/ui/components/ConfirmDialog';
import { PillTabs } from '../../../../core/ui/components/PillTabs';
import { Screen } from '../../../../core/ui/components/Screen';
import { TravelIcon } from '../../components/TravelIcon';
import { TripSheet } from '../../components/TripSheet';
import { useDeleteEntry } from '../../hooks/useDeleteEntry';
import { useDeleteTrip } from '../../hooks/useDeleteTrip';
import { useTickEntry } from '../../hooks/useTickEntry';
import { useTrip } from '../../hooks/useTrip';
import { groupPacking, sortTodos, tripCountdown, tripDates } from '../../service';
import type { ListKind, PackingItem, Todo, Trip } from '../../types';
import { PackingCard } from './PackingCard';
import { PackingItemSheet } from './PackingItemSheet';
import { TodoSheet } from './TodoSheet';

const theme = moduleTheme('travel');

// One sheet at a time. What it edits stays set while it slides away.
type SheetState = {
  open: 'packing' | 'todo' | 'trip' | null;
  item: PackingItem | null;
  todo: Todo | null;
  openId: number;
};

// One trip: its dates, and a tab each for the packing list and the to-dos.
export function TripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, loading, error, reload } = useTrip(id);
  const { setTicked } = useTickEntry();
  const { remove: removeEntry, deleting: deletingEntry } = useDeleteEntry();
  const { remove: removeTrip, deleting: deletingTrip } = useDeleteTrip();

  const [tab, setTab] = useState<ListKind>('packing');
  const [sheet, setSheet] = useState<SheetState>({ open: null, item: null, todo: null, openId: 0 });
  const [toDelete, setToDelete] = useState<{ kind: ListKind; id: string; name: string } | null>(null);
  const [confirmingTrip, setConfirmingTrip] = useState(false);
  // Ticks show at once; the lists reload once the change is saved.
  const [pending, setPending] = useState<Record<string, boolean>>({});

  const items = useMemo(
    () => (data?.items ?? []).map((i) => (i.id in pending ? { ...i, isPacked: pending[i.id] } : i)),
    [data, pending],
  );
  const todos = useMemo(
    () => sortTodos((data?.todos ?? []).map((t) => (t.id in pending ? { ...t, isDone: pending[t.id] } : t))),
    [data, pending],
  );

  if (!data) {
    return (
      <Screen title={loading ? '' : 'Trip'} back trailing={<TravelIcon />}>
        {!!error && <AppText tone="danger">Could not load the trip. {error}</AppText>}
        {!loading && !error && (
          <Card>
            <AppText variant="sectionHeading">Trip not found</AppText>
            <AppText variant="supporting" tone="secondary">
              It may have been deleted.
            </AppText>
          </Card>
        )}
      </Screen>
    );
  }

  const { trip, categories, today } = data;

  const openSheet = (open: ListKind | 'trip', editing: { item?: PackingItem; todo?: Todo } = {}) =>
    setSheet((s) => ({ open, item: editing.item ?? null, todo: editing.todo ?? null, openId: s.openId + 1 }));
  const closeSheet = () => setSheet((s) => ({ ...s, open: null }));

  const toggle = async (kind: ListKind, entryId: string, ticked: boolean) => {
    setPending((p) => ({ ...p, [entryId]: ticked }));
    await setTicked(kind, entryId, ticked);
    await reload();
    setPending((p) => {
      const { [entryId]: _done, ...rest } = p;
      return rest;
    });
  };

  const askDelete = (kind: ListKind, entry: { id: string; name: string }) => {
    closeSheet();
    setToDelete({ kind, id: entry.id, name: entry.name });
  };

  const deleteEntry = async () => {
    if (!toDelete) return;
    const ok = await removeEntry(toDelete.kind, toDelete.id);
    setToDelete(null);
    if (ok) await reload();
  };

  const deleteTrip = async () => {
    const ok = await removeTrip(trip.id, trip.name);
    setConfirmingTrip(false);
    if (!ok) return;
    if (router.canGoBack()) router.back();
    else router.replace('/travel');
  };

  const isPacking = tab === 'packing';
  const isEmpty = isPacking ? items.length === 0 : todos.length === 0;
  const packedCount = items.filter((i) => i.isPacked).length;
  const doneCount = todos.filter((t) => t.isDone).length;

  return (
    <Screen
      title={trip.name}
      back
      trailing={<HeaderActions onEdit={() => openSheet('trip')} />}
      subheader={
        <>
          <DateLine trip={trip} today={today} />
          <PillTabs
            stretch
            tabs={[
              { value: 'packing', label: 'Packing', detail: `${packedCount}/${items.length}` },
              { value: 'todo', label: 'To do', detail: `${doneCount}/${todos.length}` },
            ]}
            value={tab}
            onChange={setTab}
          />
          <AddField
            label={isPacking ? 'Add something to pack' : 'Add a to-do'}
            accent={theme.primary}
            onPress={() => openSheet(tab)}
          />
        </>
      }
    >
      {!!error && <AppText tone="danger">Could not refresh the trip. {error}</AppText>}

      {!!isEmpty && (
        <Card>
          <AppText variant="sectionHeading">Nothing here yet</AppText>
          <AppText variant="supporting" tone="secondary">
            {isPacking
              ? 'Add what you want to bring, then tick it off as it goes in the bag.'
              : 'Add things to take care of before you leave.'}
          </AppText>
        </Card>
      )}
      {!!isPacking && !isEmpty && (
        <PackingCard
          groups={groupPacking(items, categories)}
          onToggle={(item) => void toggle('packing', item.id, !item.isPacked)}
          onOpen={(item) => openSheet('packing', { item })}
        />
      )}
      {!isPacking && !isEmpty && (
        <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
          {todos.map((todo, index) => (
            <CheckItemRow
              key={todo.id}
              name={todo.name}
              checked={todo.isDone}
              accent={theme.primary}
              divider={index > 0}
              onToggle={() => void toggle('todo', todo.id, !todo.isDone)}
              onOpen={() => openSheet('todo', { todo })}
            />
          ))}
        </Card>
      )}

      <PackingItemSheet
        visible={sheet.open === 'packing'}
        openId={sheet.openId}
        tripId={trip.id}
        item={sheet.item}
        categories={categories}
        onSaved={() => void reload()}
        onDelete={(item) => askDelete('packing', item)}
        onClose={closeSheet}
      />
      <TodoSheet
        visible={sheet.open === 'todo'}
        openId={sheet.openId}
        tripId={trip.id}
        todo={sheet.todo}
        onSaved={() => void reload()}
        onDelete={(todo) => askDelete('todo', todo)}
        onClose={closeSheet}
      />
      <TripSheet
        visible={sheet.open === 'trip'}
        openId={sheet.openId}
        trip={trip}
        today={today}
        onSaved={() => {
          closeSheet();
          void reload();
        }}
        onDelete={() => {
          closeSheet();
          setConfirmingTrip(true);
        }}
        onClose={closeSheet}
      />

      <ConfirmDialog
        visible={toDelete !== null}
        title={toDelete?.kind === 'todo' ? 'Delete this to-do?' : 'Delete this item?'}
        message={
          <>
            <AppText tone="secondary" style={{ fontWeight: '600' }}>
              {toDelete?.name}
            </AppText>{' '}
            will be removed from this trip. This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete"
        destructive
        busy={deletingEntry}
        onConfirm={() => void deleteEntry()}
        onCancel={() => setToDelete(null)}
      />
      <ConfirmDialog
        visible={confirmingTrip}
        title="Delete this trip?"
        message={
          <>
            <AppText tone="secondary" style={{ fontWeight: '600' }}>
              {trip.name}
            </AppText>
            , its packing list and its to-dos will be deleted permanently. This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete"
        destructive
        busy={deletingTrip}
        onConfirm={() => void deleteTrip()}
        onCancel={() => setConfirmingTrip(false)}
      />
    </Screen>
  );
}

// "Sat, Jan 16 – Sun, Jan 24  in 25 days".
function DateLine({ trip, today }: { trip: Trip; today: Day }) {
  const countdown = tripCountdown(trip, today);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      <Calendar size={16} color={colors.neutral.icon.muted} strokeWidth={1.75} />
      <AppText variant="supporting" tone="secondary" style={{ flexShrink: 1 }}>
        {tripDates(trip, today)}
      </AppText>
      {countdown !== '' && (
        <AppText variant="supporting" style={{ color: theme.primary, fontWeight: '600' }}>
          {countdown}
        </AppText>
      )}
    </View>
  );
}

// The header's right end: one edit button for the trip, then the module icon.
function HeaderActions({ onEdit }: { onEdit: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel="Edit trip"
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{
          width: 40,
          height: 40,
          borderRadius: radius.pill,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Pencil size={20} color={theme.primary} strokeWidth={1.75} />
      </Pressable>
      <TravelIcon />
    </View>
  );
}
