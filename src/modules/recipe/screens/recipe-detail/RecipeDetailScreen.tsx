import { useLocalSearchParams } from 'expo-router';
import Users from 'lucide-react-native/icons/users';
import { View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { RecipeIcon } from '../../components/RecipeIcon';
import { useRecipe } from '../../hooks/useRecipe';
import { formatQuantity } from '../../quantity';
import type { Recipe, RecipeIngredientLine } from '../../types';
import { CheckRow } from './CheckRow';
import { useChecklist } from './checklist';
import { RecipeHero } from './RecipeHero';

const theme = moduleTheme('recipe');

const struck = { textDecorationLine: 'line-through' } as const;

// "500 g", "½ cup", "3" or "" (no amount).
const amount = (line: RecipeIngredientLine) =>
  [formatQuantity(line.quantity), line.unit?.abbreviation ?? ''].filter(Boolean).join(' ');

// One recipe: details, then ingredients and steps as checklists to tick off while cooking.
export function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: recipe, loading, error } = useRecipe(id);

  if (!recipe) {
    return (
      <Screen title={loading ? '' : 'Recipe'} back trailing={<RecipeIcon />}>
        {!!error && (
          <AppText tone="danger">Could not load the recipe. {error}</AppText>
        )}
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

  return (
    <Screen title={recipe.name} back trailing={<RecipeIcon />} hero={<RecipeHero />}>
      {!!error && <AppText tone="danger">Could not refresh the recipe. {error}</AppText>}
      <DetailsCard recipe={recipe} />
      {recipe.ingredients.length > 0 && <IngredientsCard lines={recipe.ingredients} />}
      {recipe.steps.length > 0 && <StepsCard steps={recipe.steps} />}
    </Screen>
  );
}

function DetailsCard({ recipe }: { recipe: Recipe }) {
  const hasServings = recipe.servings !== null;
  const hasDescription = recipe.description !== '';
  if (!hasServings && !hasDescription) return null;

  return (
    <Card>
      <AppText variant="sectionHeading">Details</AppText>
      {!!hasServings && (
        <View
          style={{
            alignSelf: 'flex-start',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 6,
            paddingHorizontal: spacing.md,
            borderRadius: radius.pill,
            backgroundColor: theme.container,
          }}
        >
          <Users size={16} color={theme.primary} strokeWidth={1.75} />
          <AppText variant="supporting" style={{ fontWeight: '500' }}>
            {recipe.servings === 1 ? '1 serving' : `${recipe.servings} servings`}
          </AppText>
        </View>
      )}
      {!!hasDescription && <AppText style={{ lineHeight: 22 }}>{recipe.description}</AppText>}
    </Card>
  );
}

function CardHeading({ title, done, total }: { title: string; done: number; total: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <AppText variant="sectionHeading">{title}</AppText>
      <AppText variant="supporting" tone="secondary">
        {done} of {total}
      </AppText>
    </View>
  );
}

function IngredientsCard({ lines }: { lines: RecipeIngredientLine[] }) {
  const { checked, toggle } = useChecklist();

  return (
    <Card style={{ gap: 0 }}>
      <View style={{ marginBottom: spacing.sm }}>
        <CardHeading title="Ingredients" done={checked.size} total={lines.length} />
      </View>
      {lines.map((line) => {
        const isChecked = checked.has(line.id);
        const tone = isChecked ? 'secondary' : 'primary';
        const qty = amount(line);
        const strike = isChecked ? struck : undefined;
        return (
          <CheckRow
            key={line.id}
            checked={isChecked}
            onToggle={() => toggle(line.id)}
            label={[qty, line.ingredient.name, line.note].filter(Boolean).join(' ')}
            style={{
              alignItems: 'center',
              paddingVertical: 10,
              borderTopWidth: 1,
              borderTopColor: colors.neutral.border.subtle,
            }}
          >
            <AppText
              tone={tone}
              style={[{ width: 72, fontWeight: '600' }, strike]}
            >
              {qty}
            </AppText>
            <View style={{ flex: 1 }}>
              <AppText tone={tone} style={strike}>
                {line.ingredient.name}
              </AppText>
              {line.note !== '' && (
                <AppText variant="supporting" tone="secondary" style={strike}>
                  {line.note}
                </AppText>
              )}
            </View>
          </CheckRow>
        );
      })}
    </Card>
  );
}

function StepsCard({ steps }: { steps: Recipe['steps'] }) {
  const { checked, toggle } = useChecklist();

  return (
    <Card style={{ gap: spacing.lg }}>
      <CardHeading title="Steps" done={checked.size} total={steps.length} />
      {steps.map((step, i) => {
        const isChecked = checked.has(step.id);
        return (
          <CheckRow
            key={step.id}
            checked={isChecked}
            onToggle={() => toggle(step.id)}
            label={`Step ${i + 1}. ${step.text}`}
            style={{ alignItems: 'flex-start' }}
          >
            <View
              style={{
                width: 28,
                height: 28,
                marginTop: -3,
                borderRadius: radius.pill,
                backgroundColor: theme.container,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppText variant="supporting" style={{ fontWeight: '600' }}>
                {i + 1}
              </AppText>
            </View>
            <AppText
              tone={isChecked ? 'secondary' : 'primary'}
              style={[{ flex: 1, lineHeight: 22 }, isChecked && struck]}
            >
              {step.text}
            </AppText>
          </CheckRow>
        );
      })}
    </Card>
  );
}
