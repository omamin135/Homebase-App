import { useRouter } from 'expo-router';
import FolderIcon from 'lucide-react-native/icons/folder';
import FolderPlus from 'lucide-react-native/icons/folder-plus';
import Plus from 'lucide-react-native/icons/plus';
import X from 'lucide-react-native/icons/x';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { categoryColorAt, colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { FolderSheet } from '../../components/FolderSheet';
import { RecipeIcon } from '../../components/RecipeIcon';
import { RecipeRow } from '../../components/RecipeRow';
import { SearchField } from '../../../../core/ui/components/SearchField';
import { useRecipeLibrary } from '../../hooks/useRecipeLibrary';
import { filterRecipes, findFolderWithTags, recipeCount } from '../../service';
import type { Folder, RecipeSummary, Tag } from '../../types';
import { colorShades } from '../../components/colorShades';
import { FilterSheet } from './FilterSheet';

const theme = moduleTheme('recipe');

type Sheet = 'filter' | 'folder' | null;

// Recipe module entry screen. With no search or filter: the add and ingredients
// buttons, folders, then all recipes. While searching or filtering: the active
// tags, a count (with "Save as folder") and the matching recipes.
export function RecipeListScreen() {
  const router = useRouter();
  const { data, loading, error } = useRecipeLibrary();
  const recipes = data?.recipes ?? [];
  const tags = data?.tags ?? [];
  const folders = data?.folders ?? [];

  const [query, setQuery] = useState('');
  // Ids of the tags being filtered on.
  const [selected, setSelected] = useState<string[]>([]);
  const [sheet, setSheet] = useState<Sheet>(null);
  // Bumped on every open so the sheet starts from fresh values.
  const [sheetKey, setSheetKey] = useState(0);
  // Tags a new folder starts with: the filter for "Save as folder", none for the tile.
  const [newFolderTags, setNewFolderTags] = useState<string[]>([]);

  const openSheet = (next: Exclude<Sheet, null>) => {
    setSheetKey((k) => k + 1);
    setSheet(next);
  };
  const openFolder = (id: string) => router.push({ pathname: '/recipe/folder/[id]', params: { id } });

  // Tags that no longer exist (e.g. after a reload) are ignored.
  const activeTags = tags.filter((t) => selected.includes(t.id));
  const activeIds = activeTags.map((t) => t.id);
  const searching = activeIds.length > 0 || query.trim() !== '';
  const shown = searching ? filterRecipes(recipes, activeIds, query) : recipes;
  const sameFolder = findFolderWithTags(folders, activeIds);

  return (
    <Screen
      title="Recipes"
      back
      trailing={<RecipeIcon />}
      subheader={
        <SearchField
          accent={theme}
          value={query}
          onChangeText={setQuery}
          placeholder="Search recipes"
          onFilter={() => openSheet('filter')}
          filterCount={activeIds.length}
        />
      }
    >
      {!!error && <AppText tone="danger">Could not load your recipes. {error}</AppText>}

      {!searching && (
        <>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button
              label="Add recipe"
              color={theme.primary}
              onPress={() => router.push('/recipe/new')}
              style={{ flex: 1 }}
            />
            <Button
              label="Ingredients"
              variant="secondary"
              onPress={() => router.push('/recipe/ingredients')}
              style={{ flex: 1 }}
            />
          </View>

          <SectionHeading title="Folders" />
          <FolderStrip
            folders={folders}
            recipes={recipes}
            onOpen={openFolder}
            onNew={() => {
              setNewFolderTags([]);
              openSheet('folder');
            }}
          />

          <SectionHeading title="All recipes" count={loading ? undefined : recipeCount(recipes.length)} />
          {!loading && recipes.length === 0 && (
            <Card>
              <AppText variant="sectionHeading">No recipes yet</AppText>
              <AppText variant="supporting" tone="secondary">
                Saved recipes will appear here.
              </AppText>
            </Card>
          )}
        </>
      )}

      {!!searching && (
        <>
          {activeTags.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{ marginHorizontal: -spacing.lg, flexGrow: 0 }}
              contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: 6, alignItems: 'center' }}
            >
              {activeTags.map((tag) => (
                <ActiveFilterChip
                  key={tag.id}
                  tag={tag}
                  onRemove={() => setSelected(activeIds.filter((id) => id !== tag.id))}
                />
              ))}
              <Pressable
                onPress={() => setSelected([])}
                accessibilityRole="button"
                android_ripple={{ color: colors.neutral.ripple.onLight }}
                style={{
                  height: 32,
                  justifyContent: 'center',
                  paddingHorizontal: spacing.sm,
                  borderRadius: radius.pill,
                  overflow: 'hidden',
                }}
              >
                <AppText variant="supporting" style={{ fontWeight: '600', color: theme.primary }}>
                  Clear all
                </AppText>
              </Pressable>
            </ScrollView>
          )}

          <View
            style={{
              minHeight: 32,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: spacing.sm,
            }}
          >
            <AppText
              variant="supporting"
              tone="secondary"
              accessibilityLiveRegion="polite"
              style={{ flexShrink: 1 }}
            >
              {recipeCount(shown.length)}
              {sameFolder ? ` · same as ${sameFolder.name}` : ''}
            </AppText>
            {activeIds.length > 0 && !sameFolder && (
              <Pressable
                onPress={() => {
                  setNewFolderTags(activeIds);
                  openSheet('folder');
                }}
                accessibilityRole="button"
                android_ripple={{ color: colors.neutral.ripple.onLight }}
                style={{
                  height: 32,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.xs,
                  paddingHorizontal: spacing.xs,
                  borderRadius: radius.sm,
                  overflow: 'hidden',
                }}
              >
                <FolderPlus size={16} color={theme.primary} strokeWidth={2} />
                <AppText style={{ fontWeight: '600', color: theme.primary }}>Save as folder</AppText>
              </Pressable>
            )}
          </View>

          {!loading && shown.length === 0 && (
            <Card style={{ gap: spacing.xs }}>
              <AppText variant="sectionHeading">No recipes match</AppText>
              <AppText variant="supporting" tone="secondary">
                Try fewer tags, or clear the search.
              </AppText>
            </Card>
          )}
        </>
      )}

      {shown.map((recipe) => (
        <RecipeRow
          key={recipe.id}
          recipe={recipe}
          highlightTagIds={activeIds}
          onPress={() => router.push(`/recipe/${recipe.id}`)}
        />
      ))}

      <FilterSheet
        key={`filter-${sheetKey}`}
        visible={sheet === 'filter'}
        tags={tags}
        selected={activeIds}
        recipes={recipes}
        query={query}
        onApply={(ids) => {
          setSelected(ids);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
      <FolderSheet
        key={`folder-${sheetKey}`}
        visible={sheet === 'folder'}
        initialTagIds={newFolderTags}
        folders={folders}
        colors={data?.colors ?? []}
        tags={tags}
        recipes={recipes}
        onClose={() => setSheet(null)}
        onSaved={(id) => {
          setSheet(null);
          setSelected([]);
          setQuery('');
          openFolder(id);
        }}
      />
    </Screen>
  );
}

// An active tag filter above the results: the tag's tint, outlined in its colour; tap to remove.
function ActiveFilterChip({ tag, onRemove }: { tag: Tag; onRemove: () => void }) {
  const shade = categoryColorAt(tag.order);
  return (
    <Pressable
      onPress={onRemove}
      accessibilityRole="button"
      accessibilityLabel={`Remove ${tag.name} filter`}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        height: 32,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingLeft: spacing.md,
        paddingRight: spacing.sm,
        borderRadius: radius.pill,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: shade.primary,
        backgroundColor: shade.container,
      }}
    >
      <AppText variant="supporting" style={{ fontWeight: '500' }}>
        {tag.name}
      </AppText>
      <X size={14} color={colors.neutral.text.primary} strokeWidth={2} />
    </Pressable>
  );
}

function SectionHeading({ title, count }: { title: string; count?: string }) {
  return (
    <View
      style={{
        marginTop: spacing.sm,
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
      }}
    >
      <AppText variant="sectionHeading" accessibilityRole="header">
        {title}
      </AppText>
      {count !== undefined && (
        <AppText variant="supporting" tone="secondary">
          {count}
        </AppText>
      )}
    </View>
  );
}

// Folders as a row of tiles that scrolls sideways, ending with "New folder".
function FolderStrip({
  folders,
  recipes,
  onOpen,
  onNew,
}: {
  folders: Folder[];
  recipes: RecipeSummary[];
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const tile = { minHeight: 88, padding: spacing.md, gap: 6, borderRadius: radius.card } as const;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -spacing.lg, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
    >
      {folders.map((folder) => (
        <Pressable
          key={folder.id}
          onPress={() => onOpen(folder.id)}
          accessibilityRole="button"
          android_ripple={{ color: colors.neutral.ripple.onLight }}
          style={{
            ...tile,
            width: 148,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: colors.neutral.border.subtle,
            backgroundColor: colors.neutral.surface.primary,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: radius.sm + 2,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colorShades(folder.colorId).container,
            }}
          >
            <FolderIcon size={20} color={colorShades(folder.colorId).primary} strokeWidth={1.75} />
          </View>
          <AppText style={{ fontWeight: '600' }} numberOfLines={2}>
            {folder.name}
          </AppText>
          <AppText variant="supporting" tone="secondary">
            {recipeCount(filterRecipes(recipes, folder.tagIds).length)}
          </AppText>
        </Pressable>
      ))}
      <Pressable
        onPress={onNew}
        accessibilityRole="button"
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{
          ...tile,
          width: 112,
          justifyContent: 'center',
          overflow: 'hidden',
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: colors.neutral.icon.muted,
          backgroundColor: theme.subtle,
        }}
      >
        <Plus size={20} color={theme.primary} strokeWidth={2} />
        <AppText style={{ fontWeight: '600' }}>New folder</AppText>
      </Pressable>
    </ScrollView>
  );
}
