import ChefHat from "lucide-react-native/icons/chef-hat";
import { View } from "react-native";
import { moduleTheme, radius } from "../../../core/theme";
import { AppText } from "../../../core/ui/components/AppText";
import { Card } from "../../../core/ui/components/Card";
import { Screen } from "../../../core/ui/components/Screen";

const theme = moduleTheme("recipe");

// Recipe module entry screen. Placeholder until the recipe list is built.
export function RecipeScreen() {
  return (
    <Screen
      title="Recipes"
      back
      trailing={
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
          <ChefHat size={22} color={theme.primary} strokeWidth={1.75} />
        </View>
      }
    >
      <Card>
        <AppText variant="sectionHeading">No recipes yet</AppText>
        <AppText variant="supporting" tone="secondary">
          Saved recipes will appear here.
        </AppText>
      </Card>
    </Screen>
  );
}
