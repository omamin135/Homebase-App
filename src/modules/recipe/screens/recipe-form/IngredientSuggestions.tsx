import Plus from 'lucide-react-native/icons/plus';
import { useFormContext, useWatch } from 'react-hook-form';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { findIngredientByName } from '../../service';
import type { Ingredient, RecipeFormValues, Unit } from '../../types';

const theme = moduleTheme('recipe');
const MAX_SUGGESTIONS = 5;

export const tidyName = (text: string) => text.trim().replace(/\s+/g, ' ');

// Catalog ingredients whose name contains the query; names starting with it first.
function matchIngredients(catalog: Ingredient[], query: string): Ingredient[] {
  if (!query) return [];
  return catalog
    .filter((i) => i.name.toLowerCase().includes(query))
    .sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(query) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(query) ? 0 : 1;
      return aStarts - bStarts || a.name.localeCompare(b.name);
    })
    .slice(0, MAX_SUGGESTIONS);
}

// The name with the typed part in bold.
function Highlighted({ text, query }: { text: string; query: string }) {
  const start = text.toLowerCase().indexOf(query);
  if (start === -1) return <AppText>{text}</AppText>;
  return (
    <AppText>
      {text.slice(0, start)}
      <AppText style={{ fontWeight: '600' }}>{text.slice(start, start + query.length)}</AppText>
      {text.slice(start + query.length)}
    </AppText>
  );
}

type Props = {
  /** The ingredient row being typed in. */
  componentIndex: number;
  index: number;
  catalog: Ingredient[];
  units: Unit[];
  /** Absolute position under the row's name field, set by the form screen. */
  style: StyleProp<ViewStyle>;
  onPick: (ingredient: Ingredient) => void;
  onAddNew: (name: string) => void;
};

/**
 * Floating list of catalog matches for what is typed in a row's name field,
 * ending with "Add … as a new ingredient" when nothing matches exactly.
 * Renders nothing when there is nothing to suggest.
 */
export function IngredientSuggestions({ componentIndex, index, catalog, units, style, onPick, onAddNew }: Props) {
  const { control } = useFormContext<RecipeFormValues>();
  const name = useWatch({ control, name: `components.${componentIndex}.ingredients.${index}.ingredientName` });
  const query = tidyName(name).toLowerCase();
  const exact = findIngredientByName(catalog, name);
  const matches = matchIngredients(catalog, query);
  if (!query || (matches.length === 0 && exact)) return null;

  return (
    <View
      style={[
        {
          position: 'absolute',
          borderRadius: radius.md,
          backgroundColor: colors.neutral.surface.primary,
          // Soft shadow so the list reads as floating over the rows below.
          elevation: 6,
          shadowColor: colors.neutral.text.primary,
          shadowOpacity: 0.12,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
        },
        style,
      ]}
    >
      <View
        style={{
          borderWidth: 1,
          borderColor: colors.neutral.border.subtle,
          borderRadius: radius.md,
          overflow: 'hidden',
        }}
      >
        {matches.map((ingredient, i) => {
          const usual = units.find((u) => u.id === ingredient.defaultUnitId);
          return (
            <Pressable
              key={ingredient.id}
              onPress={() => onPick(ingredient)}
              accessibilityRole="button"
              android_ripple={{ color: colors.neutral.ripple.onLight }}
              style={{
                minHeight: 48,
                paddingHorizontal: spacing.md,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: spacing.sm,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: colors.neutral.border.subtle,
              }}
            >
              <Highlighted text={ingredient.name} query={query} />
              {!!usual && (
                <AppText variant="supporting" tone="secondary">
                  usually {usual.abbreviation}
                </AppText>
              )}
            </Pressable>
          );
        })}
        {!exact && (
          <Pressable
            onPress={() => onAddNew(tidyName(name))}
            accessibilityRole="button"
            android_ripple={{ color: colors.neutral.ripple.onLight }}
            style={{
              minHeight: 48,
              paddingHorizontal: spacing.md,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.sm,
              backgroundColor: theme.subtle,
              borderTopWidth: matches.length > 0 ? 1 : 0,
              borderTopColor: colors.neutral.border.subtle,
            }}
          >
            <Plus size={20} color={theme.primary} strokeWidth={2} />
            <AppText style={{ flex: 1, fontWeight: '600' }}>Add “{tidyName(name)}” as a new ingredient</AppText>
          </Pressable>
        )}
      </View>
    </View>
  );
}
