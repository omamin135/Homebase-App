import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { Keyboard, View } from 'react-native';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { RecipeIcon } from '../../components/RecipeIcon';
import { useRecipeLookups } from '../../hooks/useRecipeLookups';
import { useSaveRecipe } from '../../hooks/useSaveRecipe';
import { emptyRecipeForm } from '../../service';
import type { Ingredient, RecipeFormValues } from '../../types';
import { AddRowButton } from './AddRowButton';
import { IngredientRow, type ViewRef } from './IngredientRow';
import { IngredientSuggestions } from './IngredientSuggestions';
import { recipeFormResolver } from './recipeFormResolver';
import { StepRow } from './StepRow';
import { TextField } from '../../components/TextField';
import { UnitSheet } from './UnitSheet';

const theme = moduleTheme('recipe');
const EMPTY_INGREDIENT = { ingredientName: '', unitId: null, quantity: '', note: '' };

// Where the suggestion list floats: under the name field of row `index`,
// in coordinates of the form container.
type SuggestionAnchor = { index: number; top: number; left: number; width: number };

export function NewRecipeScreen() {
  const router = useRouter();
  const [defaultValues] = useState(emptyRecipeForm);
  const form = useForm<RecipeFormValues>({ defaultValues, resolver: recipeFormResolver });
  const { control, handleSubmit, getValues, setValue, formState } = form;
  const ingredients = useFieldArray({ control, name: 'ingredients' });
  const steps = useFieldArray({ control, name: 'steps' });

  const lookups = useRecipeLookups();
  const catalog = lookups.data?.ingredients ?? [];
  const units = lookups.data?.units ?? [];
  const unitKinds = lookups.data?.unitKinds ?? [];

  const { save, saving } = useSaveRecipe();
  // Index of the ingredient row whose unit is being picked, or null when the sheet is closed.
  const [unitRow, setUnitRow] = useState<number | null>(null);

  // The suggestion list is drawn here, over the whole form, rather than inside
  // its row: Android only delivers taps inside a view's bounds, so a list that
  // hangs out of its row would be visible but not tappable.
  const formRef = useRef<ViewRef>(null);
  const [suggestions, setSuggestions] = useState<SuggestionAnchor | null>(null);
  const revalidate = { shouldDirty: true, shouldValidate: formState.isSubmitted };

  const openSuggestions = (index: number, anchor: ViewRef) => {
    const container = formRef.current;
    if (!container) return;
    anchor.measureLayout(container, (left, top, width, height) =>
      setSuggestions({ index, left, width, top: top + height + spacing.xs }),
    );
  };
  const closeSuggestions = (index: number) =>
    setSuggestions((current) => (current?.index === index ? null : current));

  const pickIngredient = (index: number, ingredient: Ingredient) => {
    setValue(`ingredients.${index}.ingredientName`, ingredient.name, revalidate);
    if (ingredient.defaultUnitId && !getValues(`ingredients.${index}.unitId`)) {
      setValue(`ingredients.${index}.unitId`, ingredient.defaultUnitId, revalidate);
    }
    setSuggestions(null);
    Keyboard.dismiss();
  };
  const addAsNewIngredient = (index: number, name: string) => {
    setValue(`ingredients.${index}.ingredientName`, name, revalidate);
    setSuggestions(null);
    Keyboard.dismiss();
  };

  const onSubmit = async (values: RecipeFormValues) => {
    const outcome = await save(values);
    // `invalid` can't normally happen (the resolver ran the same checks) and
    // `failed` has already shown a snackbar, so only a save leaves the screen.
    // The form is replaced by the new recipe, so back goes to the list.
    if (outcome.status === 'saved') router.replace(`/recipe/${outcome.id}`);
  };

  return (
    <FormProvider {...form}>
      <Screen title="New recipe" back trailing={<RecipeIcon />}>
        <View ref={formRef} collapsable={false} style={{ gap: spacing.md }}>
          {!!lookups.error && (
            <AppText variant="supporting" tone="danger">
              Could not load your ingredients and units. {lookups.error}
            </AppText>
          )}

          <Card>
            <Controller
              control={control}
              name="name"
              render={({ field }) => (
                <TextField
                  label="Name"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={formState.errors.name?.message}
                  autoCapitalize="words"
                />
              )}
            />
            <Controller
              control={control}
              name="servings"
              render={({ field }) => (
                <TextField
                  label="Servings"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={formState.errors.servings?.message}
                  keyboardType="number-pad"
                  style={{ width: 160 }}
                />
              )}
            />
            <Controller
              control={control}
              name="description"
              render={({ field }) => (
                <TextField
                  label="Description"
                  multiline
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </Card>

          <Card style={{ gap: 0 }}>
            <AppText variant="sectionHeading" style={{ marginBottom: spacing.md }}>
              Ingredients
            </AppText>
            {ingredients.fields.map((field, index) => (
              <IngredientRow
                key={field.id}
                index={index}
                catalog={catalog}
                units={units}
                onRemove={() => {
                  setSuggestions(null);
                  ingredients.remove(index);
                }}
                onChooseUnit={() => setUnitRow(index)}
                onOpenSuggestions={(anchor) => openSuggestions(index, anchor)}
                onCloseSuggestions={() => closeSuggestions(index)}
              />
            ))}
            <AddRowButton label="Add ingredient" onPress={() => ingredients.append(EMPTY_INGREDIENT)} />
          </Card>

          <Card style={{ gap: spacing.lg }}>
            <AppText variant="sectionHeading">Steps</AppText>
            {steps.fields.map((field, index) => (
              <StepRow key={field.id} index={index} onRemove={() => steps.remove(index)} />
            ))}
            <AddRowButton label="Add step" onPress={() => steps.append({ text: '' })} />
          </Card>

          <Button
            label={saving ? 'Saving…' : 'Save recipe'}
            color={theme.primary}
            disabled={saving}
            onPress={() => void handleSubmit(onSubmit)()}
          />

          {/* Last child, so it draws over the cards below the row being typed in. */}
          {suggestions !== null && (
            <IngredientSuggestions
              index={suggestions.index}
              catalog={catalog}
              units={units}
              style={{ top: suggestions.top, left: suggestions.left, width: suggestions.width }}
              onPick={(ingredient) => pickIngredient(suggestions.index, ingredient)}
              onAddNew={(name) => addAsNewIngredient(suggestions.index, name)}
            />
          )}
        </View>

        <UnitSheet
          visible={unitRow !== null}
          units={units}
          unitKinds={unitKinds}
          selectedUnitId={unitRow === null ? null : getValues(`ingredients.${unitRow}.unitId`)}
          onSelect={(unitId) => {
            if (unitRow !== null) setValue(`ingredients.${unitRow}.unitId`, unitId, revalidate);
            setUnitRow(null);
          }}
          onClose={() => setUnitRow(null)}
        />
      </Screen>
    </FormProvider>
  );
}
