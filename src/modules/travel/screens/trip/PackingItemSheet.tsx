import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import { Button } from '../../../../core/ui/components/Button';
import { TextField } from '../../../../core/ui/components/TextField';
import { formResolver } from '../../components/formResolver';
import { useSavePackingItem } from '../../hooks/useSavePackingItem';
import { buildPackingItemInput } from '../../service';
import type { Category, PackingItem, PackingItemFormValues } from '../../types';

const theme = moduleTheme('travel');
const resolver = formResolver<PackingItemFormValues>(buildPackingItemInput);

type Props = {
  visible: boolean;
  tripId: string;
  /** The item being edited, or null to add a new one. */
  item: PackingItem | null;
  categories: Category[];
  /** Changes every time the sheet opens, so the form starts fresh. */
  openId: number;
  /** An item was added or changed: the lists reload. */
  onSaved: () => void;
  /** Delete was tapped: the screen closes the sheet and asks first. */
  onDelete: (item: PackingItem) => void;
  onClose: () => void;
};

// Adds or edits something to pack. Adding keeps the sheet open, on the same
// category, so several items can go in one after another.
export function PackingItemSheet({ visible, openId, ...form }: Props) {
  return (
    <BottomSheet visible={visible} title={form.item ? 'Edit item' : 'Add to packing list'} onClose={form.onClose}>
      <PackingItemForm key={openId} {...form} />
    </BottomSheet>
  );
}

function PackingItemForm({
  tripId,
  item,
  categories,
  onSaved,
  onDelete,
  onClose,
}: Omit<Props, 'visible' | 'openId'>) {
  const { control, handleSubmit, reset, setFocus } = useForm<PackingItemFormValues>({
    defaultValues: {
      name: item?.name ?? '',
      quantity: item?.quantity ?? '',
      categoryId: item?.categoryId ?? categories[0]?.id ?? '',
    },
    resolver,
  });
  const { save, saving } = useSavePackingItem();

  const submit = handleSubmit(async (values) => {
    const result = await save(tripId, values, item?.id);
    if (result.status !== 'saved') return;
    onSaved();
    if (item) {
      onClose();
      return;
    }
    reset({ name: '', quantity: '', categoryId: values.categoryId });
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
            placeholder="e.g. 5, 9 pairs"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />
      <Controller
        control={control}
        name="categoryId"
        render={({ field }) => (
          <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
            <AppText variant="supporting" style={{ fontWeight: '500' }}>
              Category
            </AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {categories.map((category) => (
                <CategoryPill
                  key={category.id}
                  name={category.name}
                  selected={category.id === field.value}
                  onPress={() => field.onChange(category.id)}
                />
              ))}
            </View>
          </View>
        )}
      />
      <Button label={item ? 'Save' : 'Add'} color={theme.primary} onPress={() => void submit()} disabled={saving} />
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

function CategoryPill({ name, selected, onPress }: { name: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={name}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        height: 44,
        justifyContent: 'center',
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: selected ? theme.primary : colors.neutral.border.subtle,
        backgroundColor: selected ? theme.container : colors.neutral.surface.primary,
      }}
    >
      <AppText>{name}</AppText>
    </Pressable>
  );
}
