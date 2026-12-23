import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { colors, moduleTheme, spacing } from '../../../../core/theme';
import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import { Button } from '../../../../core/ui/components/Button';
import { TextField } from '../../../../core/ui/components/TextField';
import { useSaveItem } from '../../hooks/useSaveItem';
import { itemFormValues } from '../../service';
import type { ShoppingItem, ShoppingItemFormValues } from '../../types';
import { itemFormResolver } from './itemFormResolver';

const theme = moduleTheme('shopping');

type Props = {
  visible: boolean;
  /** The item being edited, or null to add a new one. */
  item: ShoppingItem | null;
  /** Changes every time the sheet opens, so the form starts fresh. */
  openId: number;
  /** An item was added or changed: the list reloads. */
  onSaved: () => void;
  /** Delete was tapped: the screen closes the sheet and asks first. */
  onDelete: (item: ShoppingItem) => void;
  onClose: () => void;
};

// Adds or edits an item: what to buy, an optional quantity and an optional note
// on where to get it, all free text. Adding keeps the sheet open with an empty
// form, so several items can go in one after another.
export function ItemSheet({ visible, item, openId, onSaved, onDelete, onClose }: Props) {
  return (
    <BottomSheet visible={visible} title={item ? 'Edit item' : 'Add item'} onClose={onClose}>
      <ItemForm key={openId} item={item} onSaved={onSaved} onDelete={onDelete} onClose={onClose} />
    </BottomSheet>
  );
}

type FormProps = Omit<Props, 'visible' | 'openId'>;

function ItemForm({ item, onSaved, onDelete, onClose }: FormProps) {
  const { control, handleSubmit, reset, setFocus } = useForm<ShoppingItemFormValues>({
    defaultValues: itemFormValues(item),
    resolver: itemFormResolver,
  });
  const { save, saving } = useSaveItem();

  const submit = handleSubmit(async (values) => {
    const result = await save(values, item?.id);
    if (result.status !== 'saved') return;
    onSaved();
    if (item) {
      onClose();
      return;
    }
    reset(itemFormValues(null));
    setFocus('name');
  });

  return (
    <View style={{ gap: spacing.lg }}>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="Item"
            accent={theme.primary}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoFocus={!item}
            autoCapitalize="sentences"
            returnKeyType="done"
            submitBehavior="submit"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      <Controller
        control={control}
        name="quantity"
        render={({ field }) => (
          <TextField
            label="Quantity (optional)"
            accent={theme.primary}
            placeholder="e.g. 2 lb, 1 dozen"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller
        control={control}
        name="note"
        render={({ field }) => (
          <TextField
            label="Where to get it (optional)"
            accent={theme.primary}
            placeholder="e.g. Costco, the big pack"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Button label={item ? 'Save' : 'Add to list'} color={theme.primary} onPress={() => void submit()} disabled={saving} />
      {!!item && (
        <Button
          label="Delete item"
          variant="secondary"
          color={colors.semantic.danger.primary}
          onPress={() => onDelete(item)}
          disabled={saving}
        />
      )}
    </View>
  );
}
