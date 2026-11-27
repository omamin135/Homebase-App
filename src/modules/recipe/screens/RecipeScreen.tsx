import { useRouter } from "expo-router";
import { moduleTheme } from "../../../core/theme";
import { AppText } from "../../../core/ui/components/AppText";
import { Button } from "../../../core/ui/components/Button";
import { Card } from "../../../core/ui/components/Card";
import { Screen } from "../../../core/ui/components/Screen";
import { RecipeIcon } from "../components/RecipeIcon";

const theme = moduleTheme("recipe");

// Recipe module entry screen. The recipe list replaces the placeholder card later.
export function RecipeScreen() {
  const router = useRouter();

  return (
    <Screen title="Recipes" back trailing={<RecipeIcon />}>
      <Button label="Add recipe" color={theme.primary} onPress={() => router.push("/recipe/new")} />
      <Card>
        <AppText variant="sectionHeading">No recipes yet</AppText>
        <AppText variant="supporting" tone="secondary">
          Saved recipes will appear here.
        </AppText>
      </Card>
    </Screen>
  );
}
