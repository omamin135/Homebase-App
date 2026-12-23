import { useLocalSearchParams, useRouter } from 'expo-router';
import Calendar from 'lucide-react-native/icons/calendar';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { useState } from 'react';
import { Controller, useForm, useWatch, type Control } from 'react-hook-form';
import { Keyboard, Pressable, Switch, View } from 'react-native';
import { formatDay, type Day } from '../../../../core/days';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { PickerField } from '../../../../core/ui/components/PickerField';
import { Screen } from '../../../../core/ui/components/Screen';
import { TextField } from '../../../../core/ui/components/TextField';
import { DateSheet } from '../../components/DateSheet';
import { SubscriptionIcon } from '../../components/SubscriptionIcon';
import { useSaveSubscription } from '../../hooks/useSaveSubscription';
import { useSubscriptionForm } from '../../hooks/useSubscriptionForm';
import { INTERVAL_UNITS } from '../../service';
import type { Category, SubscriptionFormValues } from '../../types';
import { CategorySheet } from './CategorySheet';
import { subscriptionFormResolver } from './subscriptionFormResolver';

const theme = moduleTheme('subscription');

/** /subscription/new: a new subscription. */
export function NewSubscriptionScreen() {
  return <SubscriptionFormScreen />;
}

/** /subscription/[id]/edit: change a saved subscription. */
export function EditSubscriptionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SubscriptionFormScreen subscriptionId={id} />;
}

// Loads the starting values, then shows the form once they are in.
function SubscriptionFormScreen({ subscriptionId }: { subscriptionId?: string }) {
  const title = subscriptionId === undefined ? 'New subscription' : 'Edit subscription';
  const { data, loading, error } = useSubscriptionForm(subscriptionId);

  if (!data) {
    return (
      <Screen title={title} back trailing={<SubscriptionIcon />}>
        {!!error && <AppText tone="danger">Could not load the subscription. {error}</AppText>}
        {!loading && !error && (
          <Card>
            <AppText variant="sectionHeading">Subscription not found</AppText>
            <AppText variant="supporting" tone="secondary">
              It may have been deleted.
            </AppText>
          </Card>
        )}
      </Screen>
    );
  }

  return (
    <SubscriptionForm
      title={title}
      subscriptionId={subscriptionId}
      initialValues={data.values}
      initialCategories={data.categories}
      today={data.today}
    />
  );
}

type FormProps = {
  title: string;
  subscriptionId?: string;
  initialValues: SubscriptionFormValues;
  initialCategories: Category[];
  today: Day;
};

function SubscriptionForm({ title, subscriptionId, initialValues, initialCategories, today }: FormProps) {
  const router = useRouter();
  const { control, handleSubmit, setValue, formState } = useForm<SubscriptionFormValues>({
    defaultValues: initialValues,
    resolver: subscriptionFormResolver,
  });
  const [billingDate, hasTrial, categoryId] = useWatch({ control, name: ['billingDate', 'hasTrial', 'categoryId'] });
  const [categories, setCategories] = useState(initialCategories);
  const [sheet, setSheet] = useState<'date' | 'category' | null>(null);
  const { save, saving } = useSaveSubscription();

  const revalidate = { shouldValidate: formState.isSubmitted };
  const category = categories.find((c) => c.id === categoryId) ?? null;

  const submit = handleSubmit(async (values) => {
    Keyboard.dismiss();
    const result = await save(values, subscriptionId);
    if (result.status !== 'saved') return;
    if (subscriptionId === undefined) router.replace({ pathname: '/subscription/[id]', params: { id: result.id } });
    else if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/subscription/[id]', params: { id: result.id } });
  });

  return (
    <Screen title={title} back trailing={<SubscriptionIcon />}>
      <Card>
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <TextField
              label="Name"
              accent={theme.primary}
              placeholder="Netflix"
              autoCapitalize="words"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="price"
          render={({ field, fieldState }) => (
            <TextField
              label={hasTrial ? 'Price after the trial ($)' : 'Price ($)'}
              accent={theme.primary}
              placeholder="15.49"
              keyboardType="decimal-pad"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
        <RepeatFields control={control} />
      </Card>

      <Card>
        <Controller
          control={control}
          name="billingDate"
          render={({ fieldState }) => (
            <PickerField
              label={hasTrial ? 'Trial ends (first charge)' : 'Next charge date'}
              value={billingDate ? formatDay(billingDate, today) : null}
              placeholder="Pick a date"
              icon={Calendar}
              error={fieldState.error?.message}
              onPress={() => {
                Keyboard.dismiss();
                setSheet('date');
              }}
            />
          )}
        />
        <AppText variant="supporting" tone="secondary">
          Any real charge date works. Later charges are worked out from it.
        </AppText>
        <Controller
          control={control}
          name="hasTrial"
          render={({ field }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText>Free trial</AppText>
                <AppText variant="supporting" tone="secondary">
                  Not counted in your totals until it starts charging.
                </AppText>
              </View>
              <Switch
                value={field.value}
                onValueChange={(on) => setValue('hasTrial', on, revalidate)}
                accessibilityLabel="Free trial"
                trackColor={{ false: colors.neutral.background.tertiary, true: theme.primary }}
                thumbColor={colors.neutral.surface.primary}
              />
            </View>
          )}
        />
      </Card>

      <Card>
        <PickerField
          label="Category"
          value={category?.name ?? null}
          placeholder="No category"
          icon={ChevronDown}
          onPress={() => {
            Keyboard.dismiss();
            setSheet('category');
          }}
        />
        <Controller
          control={control}
          name="paymentMethod"
          render={({ field }) => (
            <TextField
              label="Paid with"
              accent={theme.primary}
              placeholder="Chase Visa"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <Controller
          control={control}
          name="notes"
          render={({ field }) => (
            <TextField
              label="Notes"
              accent={theme.primary}
              multiline
              placeholder="Shared with family, cancel before the price goes up"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </Card>

      <Button
        label={saving ? 'Saving…' : 'Save subscription'}
        color={theme.primary}
        disabled={saving || formState.isSubmitting}
        onPress={() => void submit()}
      />

      <DateSheet
        visible={sheet === 'date'}
        title={hasTrial ? 'Trial ends' : 'Next charge date'}
        value={billingDate}
        today={today}
        onPick={(day) => {
          setValue('billingDate', day, revalidate);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
      <CategorySheet
        visible={sheet === 'category'}
        categories={categories}
        selectedId={categoryId}
        onSelect={(id) => {
          setValue('categoryId', id);
          setSheet(null);
        }}
        onAdded={(added) => {
          // Appended, not sorted: colours follow creation order, as the repository lists them.
          setCategories((list) => (list.some((c) => c.id === added.id) ? list : [...list, added]));
          setValue('categoryId', added.id);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
    </Screen>
  );
}

// "Every [2] [Week | Month | Year]": the count as a small field, the unit as tiles.
function RepeatFields({ control }: { control: Control<SubscriptionFormValues> }) {
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="supporting" style={{ fontWeight: '500' }}>
        Repeats every
      </AppText>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
        <Controller
          control={control}
          name="intervalCount"
          render={({ field, fieldState }) => (
            <TextField
              label="Number of units"
              hideLabel
              accent={theme.primary}
              keyboardType="number-pad"
              maxLength={2}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              style={{ width: 64 }}
            />
          )}
        />
        <Controller
          control={control}
          name="intervalUnitId"
          render={({ field }) => (
            <View style={{ flex: 1, flexDirection: 'row', gap: spacing.xs }}>
              {INTERVAL_UNITS.map((unit) => {
                const selected = unit.id === field.value;
                return (
                  <Pressable
                    key={unit.id}
                    onPress={() => field.onChange(unit.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    android_ripple={{ color: colors.neutral.ripple.onLight }}
                    style={{
                      flex: 1,
                      height: 44,
                      overflow: 'hidden',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: radius.md,
                      borderWidth: selected ? 2 : 1,
                      borderColor: selected ? theme.primary : colors.neutral.border.subtle,
                      backgroundColor: selected ? theme.container : colors.neutral.surface.primary,
                    }}
                  >
                    <AppText style={{ fontWeight: selected ? '600' : '400' }}>{unit.name}</AppText>
                  </Pressable>
                );
              })}
            </View>
          )}
        />
      </View>
    </View>
  );
}
