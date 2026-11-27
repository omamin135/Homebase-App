import { useRouter } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { Pressable, View } from "react-native";
import { colors, moduleTheme, radius } from "../../../core/theme";
import { AppText } from "../../../core/ui/components/AppText";
import { Button } from "../../../core/ui/components/Button";
import { Card } from "../../../core/ui/components/Card";
import { Screen } from "../../../core/ui/components/Screen";
import { RecipeIcon } from "../components/RecipeIcon";
import { useRecipes } from "../hooks/useRecipes";

const theme = moduleTheme("recipe");

// Recipe module entry screen: the add button and the saved recipes, newest first.
export function RecipeScreen() {
  const router = useRouter();
  const { data: recipes, loading, error } = useRecipes();

  return (
    <Screen title="Recipes" back trailing={<RecipeIcon />}>
      <Button label="Add recipe" color={theme.primary} onPress={() => router.push("/recipe/new")} />
      {!!error && <AppText tone="danger">Could not load your recipes. {error}</AppText>}
      {!loading && recipes?.length === 0 && (
        <Card>
          <AppText variant="sectionHeading">No recipes yet</AppText>
          <AppText variant="supporting" tone="secondary">
            Saved recipes will appear here.
          </AppText>
        </Card>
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
