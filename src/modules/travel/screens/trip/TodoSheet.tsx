import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { colors, moduleTheme, spacing } from '../../../../core/theme';
import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import { Button } from '../../../../core/ui/components/Button';
import { TextField } from '../../../../core/ui/components/TextField';
import { formResolver } from '../../components/formResolver';
import { useSaveTodo } from '../../hooks/useSaveTodo';
import { buildTodoInput } from '../../service';
import type { Todo, TodoFormValues } from '../../types';

const theme = moduleTheme('travel');
const resolver = formResolver<TodoFormValues>(buildTodoInput);

type Props = {
  visible: boolean;
  tripId: string;
  /** The to-do being edited, or null to add a new one. */
  todo: Todo | null;
  /** Changes every time the sheet opens, so the form starts fresh. */
  openId: number;
  /** A to-do was added or changed: the lists reload. */
  onSaved: () => void;
  /** Delete was tapped: the screen closes the sheet and asks first. */
  onDelete: (todo: Todo) => void;
  onClose: () => void;
};

// Adds or edits a to-do. Adding keeps the sheet open, so several can go in one after another.
export function TodoSheet({ visible, openId, ...form }: Props) {
  return (
    <BottomSheet visible={visible} title={form.todo ? 'Edit to-do' : 'Add to-do'} onClose={form.onClose}>
      <TodoForm key={openId} {...form} />
    </BottomSheet>
  );
}

function TodoForm({ tripId, todo, onSaved, onDelete, onClose }: Omit<Props, 'visible' | 'openId'>) {
  const { control, handleSubmit, reset, setFocus } = useForm<TodoFormValues>({
    defaultValues: { name: todo?.name ?? '' },
    resolver,
  });
  const { save, saving } = useSaveTodo();

  const submit = handleSubmit(async (values) => {
    const result = await save(tripId, values, todo?.id);
    if (result.status !== 'saved') return;
    onSaved();
    if (todo) {
      onClose();
      return;
    }
    reset({ name: '' });
    setFocus('name');
  });

  return (
    <View style={{ gap: spacing.lg }}>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="To-do"
            accent={theme.primary}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoFocus={!todo}
            autoCapitalize="sentences"
            returnKeyType="done"
            submitBehavior="submit"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      <Button label={todo ? 'Save' : 'Add'} color={theme.primary} onPress={() => void submit()} disabled={saving} />
      {!!todo && (
        <Button
          label="Delete to-do"
          variant="secondary"
          color={colors.semantic.danger.primary}
          onPress={() => onDelete(todo)}
          disabled={saving}
        />
      )}
    </View>
  );
}
