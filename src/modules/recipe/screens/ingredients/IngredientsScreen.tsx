import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { RecipeIcon } from '../../components/RecipeIcon';
import { useRecipeLookups } from '../../hooks/useRecipeLookups';
import { findIngredientByName, searchIngredients } from '../../service';
import type { Ingredient } from '../../types';
import { AddIngredientSheet } from './AddIngredientSheet';
import { SearchField } from '../../../../core/ui/components/SearchField';

const theme = moduleTheme('recipe');

type Row = { ingredient: Ingredient; matchStart: number; matchLength: number };

// The ingredient catalog: browse it by letter, search it, and add to it.
export function IngredientsScreen() {
  const { data, loading, error, reload } = useRecipeLookups();
  const [query, setQuery] = useState('');
  // The add sheet, and the name it opens with.
  const [adding, setAdding] = useState<{ name: string } | null>(null);

  const ingredients = data?.ingredients ?? [];
  const unitAbbreviation = new Map((data?.units ?? []).map((u) => [u.id, u.abbreviation]));
  const searching = query.trim() !== '';
  const matches = searchIngredients(ingredients, query);
  // Offer to add the searched text unless an ingredient already has that name.
  const offerAdd = searching && !findIngredientByName(ingredients, query);

  const onAdded = () => {
    setAdding(null);
    setQuery('');
    void reload();
  };

  return (
    <Screen
      title="Ingredients"
      back
      trailing={<RecipeIcon />}
      subheader={<SearchField value={query} onChangeText={setQuery} placeholder="Search ingredients" accent={theme} />}
    >
      {!searching && (
        <Button label="Add ingredient" color={theme.primary} onPress={() => setAdding({ name: '' })} />
      )}
      {!!error && <AppText tone="danger">Could not load your ingredients. {error}</AppText>}

      {!loading && (
        <AppText variant="supporting" tone="secondary" accessibilityLiveRegion="polite">
          {countLabel(searching, ingredients.length, matches.length)}
        </AppText>
      )}

      {!searching &&
        groupByLetter(ingredients).map(({ letter, rows }) => (
          <View key={letter} style={{ gap: 6 }}>
            <AppText
              variant="supporting"
              tone="secondary"
              style={{ fontWeight: '600', marginLeft: spacing.xs }}
              accessibilityRole="header"
            >
              {letter}
            </AppText>
            <IngredientCard rows={rows} unitAbbreviation={unitAbbreviation} />
          </View>
        ))}

      {!!searching && matches.length > 0 && (
        <IngredientCard
          rows={matches}
          unitAbbreviation={unitAbbreviation}
          addName={offerAdd ? query.trim() : undefined}
          onAdd={() => setAdding({ name: query.trim() })}
        />
      )}

      {!!searching && !loading && matches.length === 0 && (
        <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
          <View style={{ padding: spacing.lg, gap: spacing.xs }}>
            <AppText variant="sectionHeading">No ingredients match “{query.trim()}”</AppText>
            <AppText variant="supporting" tone="secondary">
              Check the spelling, or add it as a new ingredient.
            </AppText>
          </View>
          <AddRow name={query.trim()} onPress={() => setAdding({ name: query.trim() })} />
        </Card>
      )}

      <AddIngredientSheet
        visible={adding !== null}
        initialName={adding?.name ?? ''}
        ingredients={ingredients}
        units={data?.units ?? []}
        unitKinds={data?.unitKinds ?? []}
        onClose={() => setAdding(null)}
        onAdded={onAdded}
      />
    </Screen>
  );
}

function countLabel(searching: boolean, total: number, matches: number) {
  if (!searching) return total === 1 ? '1 ingredient' : `${total} ingredients`;
  return matches === 1 ? '1 match' : `${matches} matches`;
}

// Alphabetical sections by first letter. The catalog arrives sorted by name.
function groupByLetter(ingredients: Ingredient[]) {
  const groups: { letter: string; rows: Row[] }[] = [];
  for (const ingredient of ingredients) {
    const letter = ingredient.name.charAt(0).toUpperCase();
    const last = groups[groups.length - 1];
    const row = { ingredient, matchStart: 0, matchLength: 0 };
    if (last?.letter === letter) last.rows.push(row);
    else groups.push({ letter, rows: [row] });
  }
  return groups;
}

type CardProps = {
  rows: Row[];
  unitAbbreviation: Map<string, string>;
  /** Shows an "Add … as a new ingredient" row at the end. */
  addName?: string;
  onAdd?: () => void;
};

// A card of ingredient rows: name (search match in bold) and default unit.
function IngredientCard({ rows, unitAbbreviation, addName, onAdd }: CardProps) {
  return (
    <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
      <View style={{ paddingHorizontal: spacing.lg }}>
        {rows.map(({ ingredient, matchStart, matchLength }, i) => {
          const { name, defaultUnitId } = ingredient;
          return (
            <View
              key={ingredient.id}
              style={{
                minHeight: 48,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.neutral.border.subtle,
              }}
            >
              <AppText style={{ flex: 1 }}>
                {name.slice(0, matchStart)}
                <AppText style={{ fontWeight: '700' }}>
                  {name.slice(matchStart, matchStart + matchLength)}
                </AppText>
                {name.slice(matchStart + matchLength)}
              </AppText>
              {defaultUnitId !== null && (
                <AppText variant="supporting" tone="secondary">
                  {unitAbbreviation.get(defaultUnitId) ?? ''}
                </AppText>
              )}
            </View>
          );
        })}
      </View>
      {addName !== undefined && !!onAdd && <AddRow name={addName} onPress={onAdd} />}
    </Card>
  );
}

// "Add … as a new ingredient", on the module's subtle tint.
function AddRow({ name, onPress }: { name: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: spacing.lg,
        borderTopWidth: 1,
        borderTopColor: colors.neutral.border.subtle,
        backgroundColor: theme.subtle,
      }}
    >
      <Plus size={20} color={theme.primary} strokeWidth={2} />
      <AppText style={{ flex: 1, fontWeight: '600' }}>Add “{name}” as a new ingredient</AppText>
    </Pressable>
  );
}
