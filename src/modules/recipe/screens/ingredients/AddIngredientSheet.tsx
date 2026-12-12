import { useState } from 'react';
import { View } from 'react-native';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import { Button } from '../../../../core/ui/components/Button';
import { TextField } from '../../../../core/ui/components/TextField';
import { UnitChoices } from '../../components/UnitChoices';
import { useAddIngredient } from '../../hooks/useAddIngredient';
import { findIngredientByName } from '../../service';
import type { Ingredient, Unit, UnitKind } from '../../types';

const theme = moduleTheme('recipe');

type Props = {
  visible: boolean;
  /** Pre-filled name, e.g. the text that was searched for. */
  initialName: string;
  ingredients: Ingredient[];
  units: Unit[];
  unitKinds: UnitKind[];
  onClose: () => void;
  onAdded: (ingredient: Ingredient) => void;
};

// "New ingredient" sheet: a name and a default unit chosen from the units table.
export function AddIngredientSheet(props: Props) {
  const { visible, onClose } = props;
  // The form is remounted on every open, so it starts from `initialName` each
  // time, but stays mounted while the sheet slides away.
  const [openCount, setOpenCount] = useState(0);
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setOpenCount((n) => n + 1);
  }

  return (
    <BottomSheet visible={visible} title="New ingredient" onClose={onClose}>
      <AddIngredientForm key={openCount} {...props} />
    </BottomSheet>
  );
}

function AddIngredientForm({ initialName, ingredients, units, unitKinds, onAdded }: Props) {
  const [name, setName] = useState(initialName);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();
  const { add, saving } = useAddIngredient();

  // Duplicates are allowed; this only tells the user they already have one.
  const existing = findIngredientByName(ingredients, name);

  const save = async () => {
    const outcome = await add(name, unitId);
    if (outcome.status === 'invalid') setError(outcome.error);
    if (outcome.status === 'saved') onAdded(outcome.ingredient);
  };

  return (
    <>
      <View style={{ gap: spacing.xs }}>
        <TextField
          accent={theme.primary}
          label="Name"
          placeholder="e.g. Saffron"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (error && text.trim() !== '') setError(undefined);
          }}
          error={error}
          autoCapitalize="sentences"
          returnKeyType="done"
        />
        {!!existing && (
          <AppText variant="supporting" tone="secondary">
            You already have “{existing.name}”. Saving adds a second one.
          </AppText>
        )}
      </View>

      <View style={{ gap: spacing.md }}>
        <View style={{ gap: 2 }}>
          <AppText variant="supporting" style={{ fontWeight: '500' }}>
            Default unit
          </AppText>
          <AppText variant="supporting" tone="secondary">
            Filled in when you add this ingredient to a recipe.
          </AppText>
        </View>
        <UnitChoices units={units} unitKinds={unitKinds} selectedUnitId={unitId} onSelect={setUnitId} />
      </View>

      <Button label="Save ingredient" color={theme.primary} onPress={save} disabled={saving} />
    </>
  );
}
