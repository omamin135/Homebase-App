import { useLocalSearchParams, useRouter } from 'expo-router';
import Pencil from 'lucide-react-native/icons/pencil';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import { ConfirmDialog } from '../../../../core/ui/components/ConfirmDialog';
import { Screen } from '../../../../core/ui/components/Screen';
import { FolderSheet } from '../../components/FolderSheet';
import { RecipeIcon } from '../../components/RecipeIcon';
import { RecipeRow } from '../../components/RecipeRow';
import { useDeleteFolder } from '../../hooks/useDeleteFolder';
import { useRecipeLibrary } from '../../hooks/useRecipeLibrary';
import { filterRecipes, recipeCount } from '../../service';

const theme = moduleTheme('recipe');

// A folder: the recipes that have all of its tags. Its name and tags are
// edited in a sheet, which also holds "Delete folder".
export function RecipeFolderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, loading, error, reload } = useRecipeLibrary();
  const folder = data?.folders.find((f) => f.id === id);

  const [editing, setEditing] = useState(false);
  // Bumped on every open so the sheet starts from the saved values.
  const [sheetKey, setSheetKey] = useState(0);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { remove, deleting } = useDeleteFolder();

  if (!data || !folder) {
    return (
      <Screen title={loading ? '' : 'Folder'} back trailing={<RecipeIcon />}>
        {!!error && <AppText tone="danger">Could not load the folder. {error}</AppText>}
        {!loading && !error && (
          <Card>
            <AppText variant="sectionHeading">Folder not found</AppText>
            <AppText variant="supporting" tone="secondary">
              It may have been deleted.
            </AppText>
          </Card>
        )}
      </Screen>
    );
  }

  const folderTags = data.tags.filter((t) => folder.tagIds.includes(t.id));
  const shown = filterRecipes(data.recipes, folder.tagIds);

  const deleteFolder = async () => {
    const deleted = await remove(folder.id, folder.name);
    setConfirmingDelete(false);
    if (!deleted) return;
    setEditing(false);
    if (router.canGoBack()) router.back();
    else router.replace('/recipe');
  };

  return (
    <Screen title={folder.name} back trailing={<RecipeIcon />}>
      {!!error && <AppText tone="danger">Could not refresh the folder. {error}</AppText>}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
          <AppText variant="supporting" tone="secondary">
            Recipes tagged
          </AppText>
          {folderTags.map((tag) => (
            <View
              key={tag.id}
              style={{
                height: 24,
                justifyContent: 'center',
                paddingHorizontal: 10,
                borderRadius: radius.pill,
                backgroundColor: theme.container,
              }}
            >
              <AppText variant="supporting" style={{ fontSize: 12, fontWeight: '500' }}>
                {tag.name}
              </AppText>
            </View>
          ))}
        </View>
        <Pressable
          onPress={() => {
            setSheetKey((k) => k + 1);
            setEditing(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Edit folder"
          android_ripple={{ color: colors.neutral.ripple.onLight }}
          style={{
            width: 44,
            height: 44,
            margin: -12,
            marginLeft: 0,
            borderRadius: radius.pill,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Pencil size={20} color={theme.primary} strokeWidth={1.75} />
        </Pressable>
      </View>

      <AppText variant="supporting" tone="secondary" accessibilityLiveRegion="polite">
        {recipeCount(shown.length)}
      </AppText>

      {shown.length === 0 && (
        <Card style={{ gap: spacing.xs }}>
          <AppText variant="sectionHeading">No recipes match</AppText>
          <AppText variant="supporting" tone="secondary">
            Tag recipes with all of these tags, or edit the folder.
          </AppText>
        </Card>
      )}
      {shown.map((recipe) => (
        <RecipeRow
          key={recipe.id}
          recipe={recipe}
          highlightTagIds={folder.tagIds}
          onPress={() => router.push(`/recipe/${recipe.id}`)}
        />
      ))}

      <FolderSheet
        key={sheetKey}
        visible={editing}
        folder={folder}
        tags={data.tags}
        recipes={data.recipes}
        onClose={() => setEditing(false)}
        onSaved={() => {
          setEditing(false);
          void reload();
        }}
        onDelete={() => setConfirmingDelete(true)}
      />
      <ConfirmDialog
        visible={confirmingDelete}
        title="Delete this folder?"
        message={
          <>
            <AppText tone="secondary" style={{ fontWeight: 'bold' }}>
              {folder.name}
            </AppText>{' '}
            will be deleted. Its recipes and tags stay.
          </>
        }
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
        destructive
        busy={deleting}
        onConfirm={() => void deleteFolder()}
        onCancel={() => setConfirmingDelete(false)}
      />
    </Screen>
  );
}
