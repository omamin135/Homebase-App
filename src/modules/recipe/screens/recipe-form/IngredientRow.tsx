import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { useRef, type ComponentRef } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { findIngredientByName } from '../../service';
import type { Ingredient, RecipeFormValues, Unit } from '../../types';
import { RemoveButton } from '../../../../core/ui/components/RemoveButton';
import { TextField } from '../../../../core/ui/components/TextField';

const theme = moduleTheme('recipe');

export type ViewRef = ComponentRef<typeof View>;

type Props = {
  componentIndex: number;
  index: number;
  catalog: Ingredient[];
  units: Unit[];
  onRemove: () => void;
  onChooseUnit: () => void;
  /** The name field is focused or being typed in: show suggestions under `anchor`. */
  onOpenSuggestions: (anchor: ViewRef) => void;
  onCloseSuggestions: () => void;
};

/**
 * One ingredient line: name, amount, unit and note. The suggestion list for the
 * name floats over the form and is drawn by the screen (see IngredientSuggestions).
 * Leaving the name field on an exact catalog match fills in its usual unit when
 * the row has none.
 */
export function IngredientRow({
  componentIndex,
  index,
  catalog,
  units,
  onRemove,
  onChooseUnit,
  onOpenSuggestions,
  onCloseSuggestions,
}: Props) {
  const { control, setValue, formState } = useFormContext<RecipeFormValues>();
  const name = useWatch({ control, name: `components.${componentIndex}.ingredients.${index}.ingredientName` });
  const unitId = useWatch({ control, name: `components.${componentIndex}.ingredients.${index}.unitId` });
  const nameAnchor = useRef<ViewRef>(null);

  const rowErrors = formState.errors.components?.[componentIndex]?.ingredients?.[index];
  const unit = units.find((u) => u.id === unitId);

  const openSuggestions = () => {
    if (nameAnchor.current) onOpenSuggestions(nameAnchor.current);
  };

  return (
    <View
      style={{
        gap: spacing.sm,
        paddingVertical: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.neutral.border.subtle,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
        <View ref={nameAnchor} collapsable={false} style={{ flex: 1 }}>
          <Controller
            control={control}
            name={`components.${componentIndex}.ingredients.${index}.ingredientName`}
            render={({ field }) => (
              <TextField
                accent={theme.primary}
                label="Ingredient"
                placeholder="Start typing, or add a new one"
                value={field.value}
                onChangeText={(text) => {
                  field.onChange(text);
                  openSuggestions();
                }}
                onFocus={openSuggestions}
                onBlur={() => {
                  field.onBlur();
                  onCloseSuggestions();
                  const exact = findIngredientByName(catalog, name);
                  if (exact?.defaultUnitId && !unitId) {
                    setValue(`components.${componentIndex}.ingredients.${index}.unitId`, exact.defaultUnitId, {
                      shouldDirty: true,
                      shouldValidate: formState.isSubmitted,
                    });
                  }
                }}
                error={!!rowErrors?.ingredientName}
              />
            )}
          />
        </View>
        <RemoveButton label={name ? `Remove ${name}` : 'Remove ingredient row'} onPress={onRemove} />
      </View>

      {!!rowErrors?.ingredientName?.message && (
        <AppText variant="supporting" tone="danger">
          {rowErrors.ingredientName.message}
        </AppText>
      )}

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Controller
          control={control}
          name={`components.${componentIndex}.ingredients.${index}.quantity`}
          render={({ field }) => (
            <TextField
              accent={theme.primary}
              label="Amount"
              placeholder="1 1/2"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={!!rowErrors?.quantity}
              style={{ width: 84 }}
            />
          )}
        />

        <View style={{ width: 104, gap: spacing.xs }}>
          <AppText variant="supporting" style={{ fontWeight: '500' }}>
            Unit
          </AppText>
          <Pressable
            onPress={onChooseUnit}
            accessibilityRole="button"
            accessibilityLabel={`Unit: ${unit ? unit.name : 'none'}`}
            android_ripple={{ color: colors.neutral.ripple.onLight }}
            style={{
              height: 44,
              overflow: 'hidden',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingLeft: spacing.md,
              paddingRight: 10,
              borderWidth: 1,
              borderColor: colors.neutral.border.subtle,
              borderRadius: radius.md,
              backgroundColor: colors.neutral.background.secondary,
            }}
          >
            <AppText tone={unit ? 'primary' : 'secondary'}>{unit ? unit.abbreviation : 'None'}</AppText>
            <ChevronDown size={18} color={colors.neutral.icon.muted} strokeWidth={1.75} />
          </Pressable>
        </View>

        <Controller
          control={control}
          name={`components.${componentIndex}.ingredients.${index}.note`}
          render={({ field }) => (
            <TextField
              accent={theme.primary}
              label="Note"
              placeholder="e.g. diced"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              style={{ flex: 1, minWidth: 0 }}
            />
          )}
        />
      </View>

      {!!rowErrors?.quantity?.message && (
        <AppText variant="supporting" tone="danger">
          {rowErrors.quantity.message}
        </AppText>
      )}
    </View>
  );
}
