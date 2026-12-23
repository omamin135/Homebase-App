import Plus from 'lucide-react-native/icons/plus';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import { ConfirmDialog } from '../../../../core/ui/components/ConfirmDialog';
import { Screen } from '../../../../core/ui/components/Screen';
import { useCheckItem } from '../../hooks/useCheckItem';
import { useClearCart } from '../../hooks/useClearCart';
import { useDeleteItem } from '../../hooks/useDeleteItem';
import { useShoppingList } from '../../hooks/useShoppingList';
import { splitList } from '../../service';
import type { ShoppingItem } from '../../types';
import { ItemRow } from './ItemRow';
import { ItemSheet } from './ItemSheet';
import { ShoppingIcon } from './ShoppingIcon';

const theme = moduleTheme('shopping');

type SheetState = { open: boolean; item: ShoppingItem | null; openId: number };

// The module's one page: a pinned "Add an item" field, what is left to buy, and
// what is already in the cart. Adding and editing happen in a bottom sheet.
export function ShoppingListScreen() {
  const { data, loading, error, reload } = useShoppingList();
  const { setChecked } = useCheckItem();
  const { remove, deleting } = useDeleteItem();
  const { clear, clearing } = useClearCart();

  // Ticks show at once; the list reloads once the change is saved.
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [sheet, setSheet] = useState<SheetState>({ open: false, item: null, openId: 0 });
  const [toDelete, setToDelete] = useState<ShoppingItem | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const list = useMemo(
    () => splitList((data ?? []).map((i) => (i.id in pending ? { ...i, isChecked: pending[i.id] } : i))),
    [data, pending],
  );

  const total = list.toBuy.length + list.inCart.length;

  const openSheet = (item: ShoppingItem | null) =>
    setSheet((s) => ({ open: true, item, openId: s.openId + 1 }));
  const closeSheet = () => setSheet((s) => ({ ...s, open: false }));

  const toggle = async (item: ShoppingItem) => {
    const next = !item.isChecked;
    setPending((p) => ({ ...p, [item.id]: next }));
    await setChecked(item.id, next);
    await reload();
    setPending((p) => {
      const { [item.id]: _done, ...rest } = p;
      return rest;
    });
  };

  const askDelete = (item: ShoppingItem) => {
    closeSheet();
    setToDelete(item);
  };

  const deleteItem = async () => {
    if (!toDelete) return;
    const ok = await remove(toDelete.id);
    setToDelete(null);
    if (ok) await reload();
  };

  const clearCart = async () => {
    const ok = await clear();
    setConfirmClear(false);
    if (ok) await reload();
  };

  const cartCount = list.inCart.length;

  return (
    <Screen title="Shopping list" back trailing={<ShoppingIcon />} subheader={<AddField onPress={() => openSheet(null)} />}>
      {!!error && <AppText tone="danger">Could not load your list. {error}</AppText>}

      {!!data && !loading && total === 0 && (
        <Card>
          <AppText variant="sectionHeading">Your list is empty</AppText>
          <AppText variant="supporting" tone="secondary">
            Add what you need, then tick items off as they go in the cart.
          </AppText>
        </Card>
      )}

      {total > 0 && (
        <ListCard
          title="To buy"
          right={
            <AppText variant="supporting" tone="secondary">
              {list.toBuy.length === 1 ? '1 item' : `${list.toBuy.length} items`}
            </AppText>
          }
        >
          {list.toBuy.length === 0 && (
            <AppText tone="secondary" style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
              Everything is in the cart.
            </AppText>
          )}
          {list.toBuy.map((item) => (
            <ItemRow key={item.id} item={item} divider onToggle={() => toggle(item)} onOpen={() => openSheet(item)} />
          ))}
        </ListCard>
      )}

      {cartCount > 0 && (
        <ListCard
          title="In the cart"
          right={
            <Pressable
              onPress={() => setConfirmClear(true)}
              accessibilityRole="button"
              accessibilityLabel="Clear the cart"
              android_ripple={{ color: colors.neutral.ripple.onLight }}
              style={{
                minHeight: 44,
                paddingHorizontal: spacing.sm,
                justifyContent: 'center',
                borderRadius: radius.md,
                overflow: 'hidden',
              }}
            >
              <AppText variant="supporting" style={{ color: theme.primary, fontWeight: '600', fontSize: 14 }}>
                Clear
              </AppText>
            </Pressable>
          }
        >
          {list.inCart.map((item) => (
            <ItemRow key={item.id} item={item} divider onToggle={() => toggle(item)} onOpen={() => openSheet(item)} />
          ))}
        </ListCard>
      )}

      <ItemSheet
        visible={sheet.open}
        item={sheet.item}
        openId={sheet.openId}
        onSaved={reload}
        onDelete={askDelete}
        onClose={closeSheet}
      />

      <ConfirmDialog
        visible={toDelete !== null}
        title="Delete this item?"
        message={
          <>
            <AppText tone="secondary" style={{ fontWeight: '600' }}>
              {toDelete?.name}
            </AppText>{' '}
            will be removed from the list. This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete"
        destructive
        busy={deleting}
        onConfirm={deleteItem}
        onCancel={() => setToDelete(null)}
      />

      <ConfirmDialog
        visible={confirmClear}
        title="Clear the cart?"
        message={`${cartCount === 1 ? 'The checked item' : `All ${cartCount} checked items`} will be removed from the list. This can't be undone.`}
        confirmLabel="Clear"
        destructive
        busy={clearing}
        onConfirm={clearCart}
        onCancel={() => setConfirmClear(false)}
      />
    </Screen>
  );
}

// Looks like an input and opens the add sheet. Pinned under the header.
function AddField({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Add an item"
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        height: 44,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.neutral.border.subtle,
        backgroundColor: colors.neutral.background.secondary,
        overflow: 'hidden',
      }}
    >
      <Plus size={20} color={theme.primary} strokeWidth={2.25} />
      <AppText tone="secondary">Add an item…</AppText>
    </Pressable>
  );
}

// A white card with a heading row and rows edge to edge under it.
function ListCard({ title, right, children }: { title: string; right: ReactNode; children: ReactNode }) {
  return (
    <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
      <View
        style={{
          minHeight: 48,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: spacing.lg,
          paddingRight: spacing.sm,
        }}
      >
        <AppText variant="sectionHeading">{title}</AppText>
        <View style={{ paddingRight: spacing.sm }}>{right}</View>
      </View>
      {children}
    </Card>
  );
}
