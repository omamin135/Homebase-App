import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { Keyboard, View } from 'react-native';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { ConfirmDialog } from '../../../../core/ui/components/ConfirmDialog';
import { Screen } from '../../../../core/ui/components/Screen';
import { RecipeIcon } from '../../components/RecipeIcon';
import { TextField } from '../../../../core/ui/components/TextField';
import { useRecipeForm } from '../../hooks/useRecipeForm';
import { useRecipeLookups } from '../../hooks/useRecipeLookups';
import { useSaveRecipe } from '../../hooks/useSaveRecipe';
import { emptyComponentForm } from '../../service';
import type { Ingredient, RecipeComponentFormValues, RecipeFormValues } from '../../types';
import { AddComponentButton } from './AddComponentButton';
import { ComponentHeader } from './ComponentHeader';
import { ComponentIngredientsCard, ComponentStepsCard, EMPTY_INGREDIENT } from './ComponentCards';
import type { ViewRef } from './IngredientRow';
import { IngredientSuggestions } from './IngredientSuggestions';
import { recipeFormResolver } from './recipeFormResolver';
import { TagPicker } from './TagPicker';
import { UnitSheet } from './UnitSheet';

const theme = moduleTheme('recipe');

/** A part of the recipe that can be edited on its own from the detail screen. */
export type RecipeSection = 'details' | 'ingredients' | 'steps';
const SECTIONS: readonly RecipeSection[] = ['details', 'ingredients', 'steps'];

const EDIT_TITLES: Record<RecipeSection, string> = {
  details: 'Edit details',
  ingredients: 'Edit ingredients',
  steps: 'Edit steps',
};

// An ingredient row: which component, and which line in it.
type RowRef = { componentIndex: number; index: number };

// Where the suggestion list floats: under the name field of a row, in
// coordinates of the form container.
type SuggestionAnchor = RowRef & { top: number; left: number; width: number };

const sameRow = (a: RowRef | null, b: RowRef) =>
  a !== null && a.componentIndex === b.componentIndex && a.index === b.index;

/** /recipe/new: the whole form for a new recipe. */
export function NewRecipeScreen() {
  return <RecipeFormScreen />;
}

/** /recipe/[id]/edit?section=…: one section of a saved recipe (all of it without `section`). */
export function EditRecipeScreen() {
  const { id, section } = useLocalSearchParams<{ id: string; section?: string }>();
  const known = SECTIONS.find((s) => s === section);
  return <RecipeFormScreen recipeId={id} section={known} />;
}

type Props = { recipeId?: string; section?: RecipeSection };

// Loads the starting values, then shows the form once they are in.
function RecipeFormScreen({ recipeId, section }: Props) {
  const title = recipeId === undefined ? 'New recipe' : section ? EDIT_TITLES[section] : 'Edit recipe';
  const { data, loading, error } = useRecipeForm(recipeId);

  if (!data) {
    return (
      <Screen title={title} back trailing={<RecipeIcon />}>
        {!!error && <AppText tone="danger">Could not load the recipe. {error}</AppText>}
        {!loading && !error && (
          <Card>
            <AppText variant="sectionHeading">Recipe not found</AppText>
            <AppText variant="supporting" tone="secondary">
              It may have been deleted.
            </AppText>
          </Card>
        )}
      </Screen>
    );
  }

  return <RecipeForm title={title} recipeId={recipeId} section={section} initialValues={data} />;
}

type FormProps = Props & { title: string; initialValues: RecipeFormValues };

// Ingredient rows and steps a component has that are not blank, for the remove confirm.
function contentCounts(component: RecipeComponentFormValues) {
  const ingredients = component.ingredients.filter(
    (r) => r.ingredientName.trim() || r.quantity.trim() || r.note.trim(),
  ).length;
  const steps = component.steps.filter((s) => s.text.trim()).length;
  return { ingredients, steps };
}

function removeMessage(name: string, { ingredients, steps }: { ingredients: number; steps: number }) {
  const parts = [
    ingredients > 0 ? (ingredients === 1 ? '1 ingredient' : `${ingredients} ingredients`) : '',
    steps > 0 ? (steps === 1 ? '1 step' : `${steps} steps`) : '',
  ].filter(Boolean);
  return { name: name.trim() || 'This component', contents: parts.join(' and ') };
}

function RecipeForm({ title, recipeId, section, initialValues }: FormProps) {
  const router = useRouter();
  const shows = (s: RecipeSection) => section === undefined || section === s;

  // A list being edited starts with one blank row if it is empty.
  const [defaultValues] = useState<RecipeFormValues>(() => ({
    ...initialValues,
    components: initialValues.components.map((c) => ({
      ...c,
      ingredients: c.ingredients.length === 0 && shows('ingredients') ? [EMPTY_INGREDIENT] : c.ingredients,
      steps: c.steps.length === 0 && shows('steps') ? [{ text: '' }] : c.steps,
    })),
  }));
  const form = useForm<RecipeFormValues>({ defaultValues, resolver: recipeFormResolver });
  const { control, handleSubmit, getValues, setValue, formState } = form;
  const components = useFieldArray({ control, name: 'components' });
  const grouped = components.fields.length > 1;

  const lookups = useRecipeLookups();
  const catalog = lookups.data?.ingredients ?? [];
  const units = lookups.data?.units ?? [];
  const unitKinds = lookups.data?.unitKinds ?? [];
  const tags = lookups.data?.tags ?? [];

  const { save, saving } = useSaveRecipe();
  // The ingredient row whose unit is being picked, or null when the sheet is closed.
  const [unitRow, setUnitRow] = useState<RowRef | null>(null);
  // The component waiting for the remove confirm, or null.
  const [removing, setRemoving] = useState<number | null>(null);

  // The suggestion list is drawn here, over the whole form, rather than inside
  // its row: Android only delivers taps inside a view's bounds, so a list that
  // hangs out of its row would be visible but not tappable.
  const formRef = useRef<ViewRef>(null);
  const [suggestions, setSuggestions] = useState<SuggestionAnchor | null>(null);
  const revalidate = { shouldDirty: true, shouldValidate: formState.isSubmitted };
  const rowPath = (row: RowRef) => `components.${row.componentIndex}.ingredients.${row.index}` as const;

  const openSuggestions = (row: RowRef, anchor: ViewRef) => {
    const container = formRef.current;
    if (!container) return;
    anchor.measureLayout(container, (left, top, width, height) =>
      setSuggestions({ ...row, left, width, top: top + height + spacing.xs }),
    );
  };
  const closeSuggestions = (row: RowRef) =>
    setSuggestions((current) => (sameRow(current, row) ? null : current));

  const pickIngredient = (row: RowRef, ingredient: Ingredient) => {
    setValue(`${rowPath(row)}.ingredientName`, ingredient.name, revalidate);
    if (ingredient.defaultUnitId && !getValues(`${rowPath(row)}.unitId`)) {
      setValue(`${rowPath(row)}.unitId`, ingredient.defaultUnitId, revalidate);
    }
    setSuggestions(null);
    Keyboard.dismiss();
  };
  const addAsNewIngredient = (row: RowRef, name: string) => {
    setValue(`${rowPath(row)}.ingredientName`, name, revalidate);
    setSuggestions(null);
    Keyboard.dismiss();
  };

  // The first tap keeps the existing lines as the first component (still to be
  // named) and adds an empty second one; later taps add one more.
  const addComponent = () => {
    setSuggestions(null);
    components.append(emptyComponentForm());
  };
  const moveComponent = (from: number, to: number) => {
    setSuggestions(null);
    components.move(from, to);
  };
  const removeComponent = (index: number) => {
    setSuggestions(null);
    setRemoving(null);
    components.remove(index);
  };
  // A component with something in it asks first; an empty one just goes.
  const askRemoveComponent = (index: number) => {
    const counts = contentCounts(getValues(`components.${index}`));
    if (counts.ingredients === 0 && counts.steps === 0) removeComponent(index);
    else setRemoving(index);
  };

  const onSubmit = async (values: RecipeFormValues) => {
    // The whole recipe is saved; sections not shown keep their loaded values.
    const outcome = await save(values, recipeId);
    // `invalid` can't normally happen (the resolver ran the same checks) and
    // `failed` has already shown a snackbar, so only a save leaves the screen.
    if (outcome.status !== 'saved') return;
    if (recipeId !== undefined) {
      // Back to the recipe, which reloads when it regains focus.
      if (router.canGoBack()) router.back();
      else router.replace(`/recipe/${recipeId}`);
    } else {
      // The form is replaced by the new recipe, so back goes to the list.
      router.replace(`/recipe/${outcome.id}`);
    }
  };

  // In the full form the components are named in the ingredients section; the
  // steps cards then just repeat the name.
  const header = (componentIndex: number, editable: boolean) =>
    grouped ? (
      <ComponentHeader
        componentIndex={componentIndex}
        componentCount={components.fields.length}
        editable={editable}
        onMove={(to) => moveComponent(componentIndex, to)}
        onRemove={() => askRemoveComponent(componentIndex)}
      />
    ) : null;

  const removingSummary =
    removing === null
      ? null
      : removeMessage(getValues(`components.${removing}.name`) ?? '', contentCounts(getValues(`components.${removing}`)));

  return (
    <FormProvider {...form}>
      <Screen title={title} back trailing={<RecipeIcon />}>
        <View ref={formRef} collapsable={false} style={{ gap: spacing.md }}>
          {!!lookups.error && (
            <AppText variant="supporting" tone="danger">
              Could not load your ingredients and units. {lookups.error}
            </AppText>
          )}

          {shows('details') && (
            <Card>
              <Controller
                control={control}
                name="name"
                render={({ field }) => (
                  <TextField
                    accent={theme.primary}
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
                    accent={theme.primary}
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
                name="tags"
                render={({ field }) => (
                  <TagPicker tags={tags} value={field.value} onChange={field.onChange} />
                )}
              />
              <Controller
                control={control}
                name="description"
                render={({ field }) => (
                  <TextField
                    accent={theme.primary}
                    label="Description"
                    multiline
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </Card>
          )}

          {shows('ingredients') &&
            components.fields.map((field, componentIndex) => (
              <ComponentIngredientsCard
                key={field.id}
                componentIndex={componentIndex}
                header={header(componentIndex, true)}
                catalog={catalog}
                units={units}
                onChooseUnit={(index) => setUnitRow({ componentIndex, index })}
                onOpenSuggestions={(index, anchor) => openSuggestions({ componentIndex, index }, anchor)}
                onCloseSuggestions={(index) => closeSuggestions({ componentIndex, index })}
                onRowRemoved={() => setSuggestions(null)}
              />
            ))}
          {shows('ingredients') && <AddComponentButton firstSplit={!grouped} onPress={addComponent} />}

          {shows('steps') &&
            components.fields.map((field, componentIndex) => (
              <ComponentStepsCard
                key={field.id}
                componentIndex={componentIndex}
                header={header(componentIndex, !shows('ingredients'))}
              />
            ))}
          {shows('steps') && !shows('ingredients') && (
            <AddComponentButton firstSplit={!grouped} onPress={addComponent} />
          )}

          <Button
            label={saving ? 'Saving…' : recipeId === undefined ? 'Save recipe' : 'Save changes'}
            color={theme.primary}
            disabled={saving}
            onPress={() => void handleSubmit(onSubmit)()}
          />

          {/* Last child, so it draws over the cards below the row being typed in. */}
          {suggestions !== null && (
            <IngredientSuggestions
              componentIndex={suggestions.componentIndex}
              index={suggestions.index}
              catalog={catalog}
              units={units}
              style={{ top: suggestions.top, left: suggestions.left, width: suggestions.width }}
              onPick={(ingredient) => pickIngredient(suggestions, ingredient)}
              onAddNew={(name) => addAsNewIngredient(suggestions, name)}
            />
          )}
        </View>

        <UnitSheet
          visible={unitRow !== null}
          units={units}
          unitKinds={unitKinds}
          selectedUnitId={unitRow === null ? null : getValues(`${rowPath(unitRow)}.unitId`)}
          onSelect={(unitId) => {
            if (unitRow !== null) setValue(`${rowPath(unitRow)}.unitId`, unitId, revalidate);
            setUnitRow(null);
          }}
          onClose={() => setUnitRow(null)}
        />

        <ConfirmDialog
          visible={removing !== null}
          title="Remove this component?"
          message={
            <>
              <AppText tone="secondary" style={{ fontWeight: 'bold' }}>
                {removingSummary?.name ?? ''}
              </AppText>
              {removingSummary?.contents ? ` and its ${removingSummary.contents}` : ''} will be removed from
              the recipe when you save.
            </>
          }
          confirmLabel="Remove"
          destructive
          onConfirm={() => {
            if (removing !== null) removeComponent(removing);
          }}
          onCancel={() => setRemoving(null)}
        />
      </Screen>
    </FormProvider>
  );
}
