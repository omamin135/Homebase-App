import { useLocalSearchParams, useRouter } from "expo-router";
import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import Pencil from "lucide-react-native/icons/pencil";
import Users from "lucide-react-native/icons/users";
import { useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { colors, moduleTheme, radius, spacing } from "../../../../core/theme";
import { AppText } from "../../../../core/ui/components/AppText";
import { Button } from "../../../../core/ui/components/Button";
import { Card } from "../../../../core/ui/components/Card";
import { ConfirmDialog } from "../../../../core/ui/components/ConfirmDialog";
import { Screen } from "../../../../core/ui/components/Screen";
import { RecipeIcon } from "../../components/RecipeIcon";
import { TagPill } from "../../components/TagPill";
import { useDeleteRecipe } from "../../hooks/useDeleteRecipe";
import { useRecipe } from "../../hooks/useRecipe";
import { formatQuantity } from "../../quantity";
import type { Recipe, RecipeComponent, RecipeIngredientLine } from "../../types";
import type { RecipeSection } from "../recipe-form/RecipeFormScreen";
import { CheckRow } from "./CheckRow";
import { useChecklist } from "./checklist";
import { componentShade } from "./componentShade";
import { RecipeHero } from "./RecipeHero";

const theme = moduleTheme("recipe");

const struck = { textDecorationLine: "line-through" } as const;

// "500 g", "½ cup", "3" or "" (no amount).
const amount = (line: RecipeIngredientLine) =>
  [formatQuantity(line.quantity), line.unit?.abbreviation ?? ""]
    .filter(Boolean)
    .join(" ");

// One recipe: details, then ingredients and steps as checklists to tick off while cooking.
export function RecipeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: recipe, loading, error } = useRecipe(id);
  const edit = (section: RecipeSection) =>
    router.push({ pathname: "/recipe/[id]/edit", params: { id, section } });

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { remove, deleting } = useDeleteRecipe();
  const deleteRecipe = async (name: string) => {
    const deleted = await remove(id, name);
    setConfirmingDelete(false);
    if (!deleted) return;
    // Back to the recipe list.
    if (router.canGoBack()) router.back();
    else router.replace("/recipe");
  };

  if (!recipe) {
    return (
      <Screen title={loading ? "" : "Recipe"} back trailing={<RecipeIcon />}>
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
    <Screen
      title={recipe.name}
      back
      trailing={<RecipeIcon />}
      hero={<RecipeHero />}
    >
      {!!error && (
        <AppText tone="danger">Could not refresh the recipe. {error}</AppText>
      )}
      <DetailsCard recipe={recipe} onEdit={() => edit("details")} />
      <IngredientsCard
        components={recipe.components}
        onEdit={() => edit("ingredients")}
      />
      <StepsCard
        components={recipe.components}
        onEdit={() => edit("steps")}
      />

      <Button
        label="Delete recipe"
        variant="secondary"
        color={colors.semantic.danger.primary}
        onPress={() => setConfirmingDelete(true)}
        style={{ marginTop: spacing.md }}
      />
      <ConfirmDialog
        visible={confirmingDelete}
        title="Delete this recipe?"
        message={
          <>
            <AppText tone="secondary" style={{ fontWeight: "bold" }}>
              {recipe.name}
            </AppText>{" "}
            and
            its ingredients will be deleted.
          </>
        }
        confirmLabel={deleting ? "Deleting…" : "Delete"}
        destructive
        busy={deleting}
        onConfirm={() => void deleteRecipe(recipe.name)}
        onCancel={() => setConfirmingDelete(false)}
      />
    </Screen>
  );
}

// An empty section still shows, so its edit button is there to fill it in.
function EmptyNote({ children }: { children: string }) {
  return (
    <AppText variant="supporting" tone="secondary">
      {children}
    </AppText>
  );
}

function DetailsCard({
  recipe,
  onEdit,
}: {
  recipe: Recipe;
  onEdit: () => void;
}) {
  const hasServings = recipe.servings !== null;
  const hasDescription = recipe.description !== "";
  const hasTags = recipe.tags.length > 0;

  return (
    <Card>
      <CardHeading title="Details" onEdit={onEdit} />
      {!hasServings && !hasDescription && !hasTags && (
        <EmptyNote>No servings, tags or description yet.</EmptyNote>
      )}
      {!!hasServings && (
        <View
          style={{
            alignSelf: "flex-start",
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingVertical: 6,
            paddingHorizontal: spacing.md,
            borderRadius: radius.pill,
            backgroundColor: theme.container,
          }}
        >
          <Users size={16} color={theme.primary} strokeWidth={1.75} />
          <AppText variant="supporting" style={{ fontWeight: "500" }}>
            {recipe.servings === 1
              ? "1 serving"
              : `${recipe.servings} servings`}
          </AppText>
        </View>
      )}
      {!!hasTags && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {recipe.tags.map((tag) => (
            <TagPill key={tag.id} tag={tag} />
          ))}
        </View>
      )}
      {!!hasDescription && (
        <AppText style={{ lineHeight: 22 }}>{recipe.description}</AppText>
      )}
    </Card>
  );
}

// Section heading with its edit button: pencil, module primary, 44dp target.
function CardHeading({ title, onEdit }: { title: string; onEdit: () => void }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <AppText variant="sectionHeading">{title}</AppText>
      <Pressable
        onPress={onEdit}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${title.toLowerCase()}`}
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{
          width: 44,
          height: 44,
          // The target overlaps the card padding so the heading row keeps its height
          // and the icon lines up with the card's right edge.
          marginVertical: -12,
          marginRight: -12,
          borderRadius: radius.pill,
          overflow: "hidden",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Pencil size={20} color={theme.primary} strokeWidth={1.75} />
      </Pressable>
    </View>
  );
}

// A component's group inside a card. With components, it has a rail in the
// component's colour down its left side; a recipe without components has none.
function ComponentGroup({
  index,
  grouped,
  children,
}: {
  index: number;
  grouped: boolean;
  children: ReactNode;
}) {
  if (!grouped) return <View>{children}</View>;
  return (
    <View
      style={{
        marginTop: spacing.lg,
        marginLeft: -spacing.xs,
        paddingLeft: spacing.md,
        borderLeftWidth: 3,
        borderLeftColor: componentShade(index).primary,
      }}
    >
      {children}
    </View>
  );
}

function IngredientsCard({
  components,
  onEdit,
}: {
  components: RecipeComponent[];
  onEdit: () => void;
}) {
  const { checked, toggle } = useChecklist();
  const grouped = components.length > 1;
  const empty = components.every((c) => c.ingredients.length === 0);

  return (
    <Card style={{ gap: 0 }}>
      <View style={{ marginBottom: grouped ? 0 : spacing.sm }}>
        <CardHeading title="Ingredients" onEdit={onEdit} />
      </View>
      {!!empty && <EmptyNote>No ingredients yet.</EmptyNote>}
      {components.map(
        (component, index) =>
          component.ingredients.length > 0 && (
          <ComponentGroup key={component.id ?? "main"} index={index} grouped={grouped}>
            {!!grouped && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  paddingBottom: 6,
                }}
              >
                <AppText style={{ fontWeight: "600" }} accessibilityRole="header">
                  {component.name}
                </AppText>
                <AppText variant="supporting" tone="secondary">
                  {component.ingredients.length === 1
                    ? "1 ingredient"
                    : `${component.ingredients.length} ingredients`}
                </AppText>
              </View>
            )}
            {component.ingredients.map((line) => {
              const isChecked = checked.has(line.id);
              const tone = isChecked ? "secondary" : "primary";
              const qty = amount(line);
              const strike = isChecked ? struck : undefined;
              return (
                <CheckRow
                  key={line.id}
                  checked={isChecked}
                  onToggle={() => toggle(line.id)}
                  label={[qty, line.ingredient.name, line.note]
                    .filter(Boolean)
                    .join(" ")}
                  style={{
                    alignItems: "center",
                    paddingVertical: 10,
                    borderTopWidth: 1,
                    borderTopColor: colors.neutral.border.subtle,
                  }}
                >
                  <AppText
                    tone={tone}
                    style={[{ width: 72, fontWeight: "600" }, strike]}
                  >
                    {qty}
                  </AppText>
                  <View style={{ flex: 1 }}>
                    <AppText tone={tone} style={strike}>
                      {line.ingredient.name}
                    </AppText>
                    {line.note !== "" && (
                      <AppText variant="supporting" tone="secondary" style={strike}>
                        {line.note}
                      </AppText>
                    )}
                  </View>
                </CheckRow>
              );
            })}
          </ComponentGroup>
        ),
      )}
    </Card>
  );
}

function StepsCard({
  components,
  onEdit,
}: {
  components: RecipeComponent[];
  onEdit: () => void;
}) {
  const { checked, toggle } = useChecklist();
  // Components whose steps are folded away. Like the checklist, this resets
  // when the recipe is opened again.
  const { checked: collapsed, toggle: toggleCollapsed } = useChecklist();
  const grouped = components.length > 1;
  const empty = components.every((c) => c.steps.length === 0);

  return (
    <Card style={{ gap: 0 }}>
      <CardHeading title="Steps" onEdit={onEdit} />
      {!!empty && (
        <View style={{ marginTop: spacing.md }}>
          <EmptyNote>No steps yet.</EmptyNote>
        </View>
      )}
      {components.map((component, index) => {
        if (component.steps.length === 0) return null;
        const key = component.id ?? "main";
        const isCollapsed = grouped && collapsed.has(key);
        const allDone = component.steps.every((s) => checked.has(s.id));
        const badge = grouped ? componentShade(index).container : theme.container;
        return (
          <ComponentGroup key={key} index={index} grouped={grouped}>
            {!!grouped && (
              <ComponentStepsHeader
                name={component.name}
                stepCount={component.steps.length}
                collapsed={isCollapsed}
                done={allDone}
                onToggle={() => toggleCollapsed(key)}
              />
            )}
            {!isCollapsed && (
              <View style={{ gap: spacing.lg, paddingTop: spacing.md }}>
                {component.steps.map((step, i) => {
                  const isChecked = checked.has(step.id);
                  const label = grouped
                    ? `${component.name}, step ${i + 1}. ${step.text}`
                    : `Step ${i + 1}. ${step.text}`;
                  return (
                    <CheckRow
                      key={step.id}
                      checked={isChecked}
                      onToggle={() => toggle(step.id)}
                      label={label}
                      style={{ alignItems: "flex-start" }}
                    >
                      <View
                        style={{
                          width: 28,
                          height: 28,
                          marginTop: -3,
                          borderRadius: radius.pill,
                          backgroundColor: badge,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <AppText variant="supporting" style={{ fontWeight: "600" }}>
                          {i + 1}
                        </AppText>
                      </View>
                      <AppText
                        tone={isChecked ? "secondary" : "primary"}
                        style={[{ flex: 1, lineHeight: 22 }, isChecked && struck]}
                      >
                        {step.text}
                      </AppText>
                    </CheckRow>
                  );
                })}
              </View>
            )}
          </ComponentGroup>
        );
      })}
    </Card>
  );
}

// A component's heading in the Steps card: tap to fold its steps away or back.
// Folded, it shows the step count, with a check once every step is ticked.
function ComponentStepsHeader({
  name,
  stepCount,
  collapsed,
  done,
  onToggle,
}: {
  name: string;
  stepCount: number;
  collapsed: boolean;
  done: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityState={{ expanded: !collapsed }}
      accessibilityLabel={`${name} steps`}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.sm,
        borderBottomWidth: collapsed ? 0 : 1,
        borderBottomColor: colors.neutral.border.subtle,
      }}
    >
      <AppText
        tone={collapsed ? "secondary" : "primary"}
        style={{ flex: 1, fontWeight: "600" }}
      >
        {name}
      </AppText>
      {!!collapsed && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xs }}>
          {!!done && <Check size={16} color={theme.primary} strokeWidth={2.5} />}
          <AppText variant="supporting" tone="secondary">
            {stepCount === 1 ? "1 step" : `${stepCount} steps`}
          </AppText>
        </View>
      )}
      <ChevronDown
        size={20}
        color={colors.neutral.icon.muted}
        strokeWidth={1.75}
        style={{ transform: [{ rotate: collapsed ? "-90deg" : "0deg" }] }}
      />
    </Pressable>
  );
}
