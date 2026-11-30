import { useState } from 'react';
import { View } from 'react-native';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import { Button } from '../../../../core/ui/components/Button';
import { TagChip } from '../../components/TagChip';
import { filterRecipes, recipeCount } from '../../service';
import type { RecipeSummary, Tag } from '../../types';

const theme = moduleTheme('recipe');

type Props = {
  visible: boolean;
  tags: Tag[];
  /** The active filter the sheet starts from. */
  selected: string[];
  recipes: RecipeSummary[];
  /** The search text, so the apply button counts what will actually show. */
  query: string;
  onApply: (tagIds: string[]) => void;
  onClose: () => void;
};

// Pick tags to filter the recipe list by. Nothing changes until "Show N recipes".
// Give it a new `key` each time it opens so it starts from the active filter.
export function FilterSheet({ visible, tags, selected, recipes, query, onApply, onClose }: Props) {
  const [draft, setDraft] = useState<string[]>(selected);
  const toggle = (id: string) =>
    setDraft((current) => (current.includes(id) ? current.filter((t) => t !== id) : [...current, id]));

  return (
    <BottomSheet visible={visible} title="Filter by tags" onClose={onClose}>
      <View style={{ gap: spacing.sm }}>
        <View style={{ gap: 2 }}>
          <AppText variant="supporting" style={{ fontWeight: '500' }}>
            Tags
          </AppText>
          <AppText variant="supporting" tone="secondary">
            Show recipes that have all of these tags.
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {tags.map((tag) => (
            <TagChip
              key={tag.id}
              name={tag.name}
              colorId={tag.colorId}
              selected={draft.includes(tag.id)}
              onPress={() => toggle(tag.id)}
            />
          ))}
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button label="Clear" variant="secondary" onPress={() => setDraft([])} style={{ flex: 1 }} />
        <Button
          label={`Show ${recipeCount(filterRecipes(recipes, draft, query).length)}`}
          color={theme.primary}
          onPress={() => onApply(draft)}
          style={{ flex: 2 }}
        />
      </View>
    </BottomSheet>
  );
}
