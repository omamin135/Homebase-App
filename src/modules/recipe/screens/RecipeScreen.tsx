import { useRouter } from "expo-router";
import Carrot from "lucide-react-native/icons/carrot";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { Pressable, View } from "react-native";
import { colors, moduleTheme, radius, spacing } from "../../../core/theme";
import { AppText } from "../../../core/ui/components/AppText";
import { Button } from "../../../core/ui/components/Button";
import { Card } from "../../../core/ui/components/Card";
import { Screen } from "../../../core/ui/components/Screen";
import { RecipeIcon } from "../components/RecipeIcon";
import { useIngredients } from "../hooks/useIngredients";
import { useRecipes } from "../hooks/useRecipes";

const theme = moduleTheme("recipe");

// Recipe module entry screen: the add button, the way into the ingredient
// catalog, and the saved recipes, newest first.
export function RecipeScreen() {
  const router = useRouter();
  const { data: recipes, loading, error } = useRecipes();
  const { data: ingredients } = useIngredients();

  return (
    <Screen title="Recipes" back trailing={<RecipeIcon />}>
      <Button label="Add recipe" color={theme.primary} onPress={() => router.push("/recipe/new")} />

      <Pressable
        onPress={() => router.push("/recipe/ingredients")}
        accessibilityRole="button"
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{ borderRadius: radius.card, overflow: "hidden" }}
      >
        <Card style={{ flexDirection: "row", alignItems: "center", paddingVertical: spacing.md }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.md,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.container,
            }}
          >
            <Carrot size={22} color={theme.primary} strokeWidth={1.75} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="sectionHeading">Ingredients</AppText>
            {ingredients !== undefined && (
              <AppText variant="supporting" tone="secondary">
                {ingredients.length === 1 ? "1 in your catalog" : `${ingredients.length} in your catalog`}
              </AppText>
            )}
          </View>
          <ChevronRight size={20} color={colors.neutral.icon.muted} strokeWidth={1.75} />
        </Card>
      </Pressable>

      {!!error && <AppText tone="danger">Could not load your recipes. {error}</AppText>}
      {!loading && recipes?.length === 0 && (
        <Card>
          <AppText variant="sectionHeading">No recipes yet</AppText>
          <AppText variant="supporting" tone="secondary">
            Saved recipes will appear here.
          </AppText>
        </Card>
      )}
      {!!recipes?.length && (
        <AppText variant="sectionHeading" style={{ marginTop: spacing.md }}>
          Your recipes
        </AppText>
      )}
      {recipes?.map((recipe) => (
        <Pressable
          key={recipe.id}
          onPress={() => router.push(`/recipe/${recipe.id}`)}
          accessibilityRole="button"
          android_ripple={{ color: colors.neutral.ripple.onLight }}
          style={{ borderRadius: radius.card, overflow: "hidden" }}
        >
          <Card style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="sectionHeading">{recipe.name}</AppText>
              {recipe.description !== "" && (
                <AppText variant="supporting" tone="secondary" numberOfLines={1}>
                  {recipe.description}
                </AppText>
              )}
            </View>
            <ChevronRight size={20} color={colors.neutral.icon.muted} strokeWidth={1.75} />
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
