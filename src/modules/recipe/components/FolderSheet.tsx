import { useState } from 'react';
import { View } from 'react-native';
import { colors, moduleTheme, spacing } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';
import { BottomSheet } from '../../../core/ui/components/BottomSheet';
import { Button } from '../../../core/ui/components/Button';
import { useSaveFolder } from '../hooks/useSaveFolder';
import { buildFolderInput, filterRecipes, recipeCount } from '../service';
import type { Folder, FolderFormErrors, RecipeSummary, Tag } from '../types';
import { TagChip } from './TagChip';
import { TextField } from './TextField';

const theme = moduleTheme('recipe');

type Props = {
  visible: boolean;
  /** The folder being edited; omit to create one. */
  folder?: Folder;
  /** Tags a new folder starts with (e.g. the active filter). */
  initialTagIds?: string[];
  tags: Tag[];
  /** For the live "N recipes right now" count. */
  recipes: RecipeSummary[];
  onClose: () => void;
  onSaved: (id: string) => void;
  /** Edit only: shows "Delete folder" (the parent asks to confirm). */
  onDelete?: () => void;
};

// New or edit folder: a name and the tags its recipes must all have.
// Give it a new `key` each time it opens so it starts from fresh values.
export function FolderSheet({
  visible,
  folder,
  initialTagIds = [],
  tags,
  recipes,
  onClose,
  onSaved,
  onDelete,
}: Props) {
  const [name, setName] = useState(folder?.name ?? '');
  const [tagIds, setTagIds] = useState<string[]>(folder?.tagIds ?? initialTagIds);
  // Errors show after the first save attempt and clear as the fields are fixed.
  const [tried, setTried] = useState(false);
  const { save, saving } = useSaveFolder();
  const built = buildFolderInput(name, tagIds);
  const liveErrors: FolderFormErrors = tried && !built.ok ? built.errors : {};

  const toggle = (id: string) =>
    setTagIds((current) => (current.includes(id) ? current.filter((t) => t !== id) : [...current, id]));

  const submit = async () => {
    setTried(true);
    if (!built.ok) return;
    const outcome = await save(name, tagIds, folder?.id);
    if (outcome.status === 'saved') onSaved(outcome.id);
  };

  return (
    <BottomSheet visible={visible} title={folder ? 'Edit folder' : 'New folder'} onClose={onClose}>
      <TextField
        label="Name"
        placeholder="e.g. Weeknight dinners"
        value={name}
        onChangeText={setName}
        error={liveErrors.name}
        autoCapitalize="sentences"
      />

      <View style={{ gap: spacing.sm }}>
        <View style={{ gap: 2 }}>
          <AppText variant="supporting" style={{ fontWeight: '500' }}>
            Tags
          </AppText>
          <AppText variant="supporting" tone="secondary">
            Recipes with all of these tags show in the folder.
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {tags.map((tag) => (
            <TagChip
              key={tag.id}
              name={tag.name}
              selected={tagIds.includes(tag.id)}
              onPress={() => toggle(tag.id)}
            />
          ))}
        </View>
        {!!liveErrors.tags && (
          <AppText variant="supporting" tone="danger">
            {liveErrors.tags}
          </AppText>
        )}
      </View>

      {tagIds.length > 0 && (
        <AppText variant="supporting" tone="secondary">
          {recipeCount(filterRecipes(recipes, tagIds).length)} right now
        </AppText>
      )}
      <Button
        label={saving ? 'Saving…' : folder ? 'Save changes' : 'Save folder'}
        color={theme.primary}
        disabled={saving}
        onPress={() => void submit()}
      />
      {!!onDelete && (
        <Button
          label="Delete folder"
          variant="secondary"
          color={colors.semantic.danger.primary}
          disabled={saving}
          onPress={onDelete}
        />
      )}
    </BottomSheet>
  );
}
