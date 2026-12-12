import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { TagChip } from '../../components/TagChip';
import { TextField } from '../../../../core/ui/components/TextField';
import { nextColorId } from '../../colors';
import { sameTagName } from '../../service';
import type { Tag } from '../../types';

const theme = moduleTheme('recipe');

type Props = {
  /** Every tag in the table, alphabetical. */
  tags: Tag[];
  /** Selected tag names. May include new names not in `tags` yet. */
  value: string[];
  onChange: (names: string[]) => void;
};

// The recipe's tags as chips to tap on or off, plus "New tag" to type one.
// New names are created in the tag table when the recipe is saved.
export function TagPicker({ tags, value, onChange }: Props) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  const isSelected = (name: string) => value.some((v) => sameTagName(v, name));
  // Tags from the table, then any new names typed in this form. A new name shows
  // the colour it will get when saved: the next least used one, in order.
  const used = tags.map((t) => t.colorId);
  const chips = [
    ...tags.map((t) => ({ name: t.name, colorId: t.colorId })),
    ...value
      .filter((v) => !tags.some((t) => sameTagName(t.name, v)))
      .map((name) => {
        const colorId = nextColorId(used);
        used.push(colorId);
        return { name, colorId };
      }),
  ];
  const names = chips.map((c) => c.name);

  const toggle = (name: string) =>
    onChange(isSelected(name) ? value.filter((v) => !sameTagName(v, name)) : [...value, name]);

  const addDraft = () => {
    const name = draft.trim().replace(/\s+/g, ' ');
    if (name) {
      // An existing tag with that name is selected rather than added twice.
      const existing = names.find((n) => sameTagName(n, name));
      if (!existing) onChange([...value, name]);
      else if (!isSelected(existing)) onChange([...value, existing]);
    }
    setDraft('');
    setAdding(false);
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ gap: 2 }}>
        <AppText variant="supporting" style={{ fontWeight: '500' }}>
          Tags
        </AppText>
        <AppText variant="supporting" tone="secondary">
          Tap to add or remove.
        </AppText>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {chips.map(({ name, colorId }) => (
          <TagChip
            key={name.toLowerCase()}
            name={name}
            colorId={colorId}
            selected={isSelected(name)}
            onPress={() => toggle(name)}
          />
        ))}

        {!adding && (
          <Pressable
            onPress={() => setAdding(true)}
            accessibilityRole="button"
            android_ripple={{ color: colors.neutral.ripple.onLight }}
            style={{
              height: 36,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              paddingHorizontal: 14,
              borderRadius: radius.pill,
              overflow: 'hidden',
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: colors.neutral.icon.muted,
              backgroundColor: theme.subtle,
            }}
          >
            <Plus size={14} color={theme.primary} strokeWidth={2.5} />
            <AppText style={{ fontWeight: '600' }}>New tag</AppText>
          </Pressable>
        )}
      </View>

      {!!adding && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <TextField
            accent={theme.primary}
            label="New tag"
            hideLabel
            placeholder="e.g. Grilling"
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={addDraft}
            autoFocus
            autoCapitalize="sentences"
            returnKeyType="done"
            style={{ flex: 1 }}
          />
          <Button label="Add" color={theme.primary} onPress={addDraft} />
        </View>
      )}
    </View>
  );
}
