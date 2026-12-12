import type { ReactNode } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import type { Ingredient, RecipeFormValues, Unit } from '../../types';
import { AddRowButton } from '../../../../core/ui/components/AddRowButton';
import { IngredientRow, type ViewRef } from './IngredientRow';
import { StepRow } from './StepRow';

const theme = moduleTheme('recipe');

export const EMPTY_INGREDIENT = { ingredientName: '', unitId: null, quantity: '', note: '' };

type IngredientsProps = {
  componentIndex: number;
  /** The component header when the recipe has components; otherwise "Ingredients" is shown. */
  header: ReactNode;
  catalog: Ingredient[];
  units: Unit[];
  onChooseUnit: (index: number) => void;
  onOpenSuggestions: (index: number, anchor: ViewRef) => void;
  onCloseSuggestions: (index: number) => void;
  /** A row was removed: the form closes any open suggestion list. */
  onRowRemoved: () => void;
};

// One component's ingredient lines in the form, in a card.
export function ComponentIngredientsCard({
  componentIndex,
  header,
  catalog,
  units,
  onChooseUnit,
  onOpenSuggestions,
  onCloseSuggestions,
  onRowRemoved,
}: IngredientsProps) {
  const { control } = useFormContext<RecipeFormValues>();
  const rows = useFieldArray({ control, name: `components.${componentIndex}.ingredients` });

  return (
    <Card style={{ gap: 0 }}>
      {header ?? (
        <AppText variant="sectionHeading" style={{ marginBottom: spacing.md }}>
          Ingredients
        </AppText>
      )}
      {rows.fields.map((field, index) => (
        <IngredientRow
          key={field.id}
          componentIndex={componentIndex}
          index={index}
          catalog={catalog}
          units={units}
          onRemove={() => {
            onRowRemoved();
            rows.remove(index);
          }}
          onChooseUnit={() => onChooseUnit(index)}
          onOpenSuggestions={(anchor) => onOpenSuggestions(index, anchor)}
          onCloseSuggestions={() => onCloseSuggestions(index)}
        />
      ))}
      <AddRowButton label="Add ingredient" accent={theme.primary} onPress={() => rows.append(EMPTY_INGREDIENT)} />
    </Card>
  );
}

// One component's steps in the form, in a card. Numbering starts at 1 in each component.
export function ComponentStepsCard({ componentIndex, header }: { componentIndex: number; header: ReactNode }) {
  const { control } = useFormContext<RecipeFormValues>();
  const steps = useFieldArray({ control, name: `components.${componentIndex}.steps` });

  return (
    <Card style={{ gap: spacing.lg }}>
      {header ?? <AppText variant="sectionHeading">Steps</AppText>}
      {steps.fields.map((field, index) => (
        <StepRow
          key={field.id}
          componentIndex={componentIndex}
          index={index}
          onRemove={() => steps.remove(index)}
        />
      ))}
      <AddRowButton label="Add step" accent={theme.primary} onPress={() => steps.append({ text: '' })} />
    </Card>
  );
}
