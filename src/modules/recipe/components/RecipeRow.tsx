import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { Pressable, View } from 'react-native';
import { colors, radius } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';
import { Card } from '../../../core/ui/components/Card';
import type { RecipeSummary } from '../types';
import { TagPill } from './TagPill';

type Props = {
  recipe: RecipeSummary;
  /** Tags being filtered on: their pills are outlined in the tag's colour. */
  highlightTagIds?: readonly string[];
  onPress: () => void;
};

// One recipe in a list: name, tag pills, one line of description, chevron.
export function RecipeRow({ recipe, highlightTagIds = [], onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{ borderRadius: radius.card, overflow: 'hidden' }}
    >
      <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1, gap: 6 }}>
          <AppText variant="sectionHeading">{recipe.name}</AppText>
          {recipe.tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {recipe.tags.map((tag) => (
                <TagPill
                  key={tag.id}
                  tag={tag}
                  size="small"
                  highlighted={highlightTagIds.includes(tag.id)}
                />
              ))}
            </View>
          )}
          {recipe.description !== '' && (
            <AppText variant="supporting" tone="secondary" numberOfLines={1}>
              {recipe.description}
            </AppText>
          )}
        </View>
        <ChevronRight size={20} color={colors.neutral.icon.muted} strokeWidth={1.75} />
      </Card>
    </Pressable>
  );
}
