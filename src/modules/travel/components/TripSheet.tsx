import Calendar from 'lucide-react-native/icons/calendar';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Keyboard, Pressable, View } from 'react-native';
import type { Day } from '../../../core/days';
import { colors, moduleTheme, radius, spacing } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';
import { BottomSheet } from '../../../core/ui/components/BottomSheet';
import { Button } from '../../../core/ui/components/Button';
import { MonthCalendar } from '../../../core/ui/components/MonthCalendar';
import { PickerField } from '../../../core/ui/components/PickerField';
import { TextField } from '../../../core/ui/components/TextField';
import { useSaveTrip } from '../hooks/useSaveTrip';
import { buildTripInput, listSizes, shortDate, tripFormValues } from '../service';
import type { Trip, TripFormValues, TripSummary } from '../types';
import { formResolver } from './formResolver';

const theme = moduleTheme('travel');
const resolver = formResolver<TripFormValues>(buildTripInput);

type Props = {
  visible: boolean;
  /** The trip being edited, or null to add a new one. */
  trip: Trip | null;
  today: Day;
  /** Changes every time the sheet opens, so the form starts fresh. */
  openId: number;
  /** New trips only: trips whose lists can be copied. */
  copySources?: TripSummary[];
  /** The trip was added or changed. */
  onSaved: (id: string) => void;
  /** Editing only. Delete was tapped: the screen closes the sheet and asks first. */
  onDelete?: () => void;
  onClose: () => void;
};

// Adds or edits a trip: where, the dates and, for a new one, which lists to start with.
export function TripSheet({ visible, openId, ...form }: Props) {
  return (
    <BottomSheet visible={visible} title={form.trip ? 'Edit trip' : 'New trip'} onClose={form.onClose}>
      <TripForm key={openId} {...form} />
    </BottomSheet>
  );
}

type DateField = 'startDate' | 'endDate';

function TripForm({ trip, today, copySources = [], onSaved, onDelete }: Omit<Props, 'visible' | 'openId'>) {
  const { control, handleSubmit, setValue, formState } = useForm<TripFormValues>({
    defaultValues: tripFormValues(trip),
    resolver,
  });
  const [startDate, endDate, copyFromId] = useWatch({ control, name: ['startDate', 'endDate', 'copyFromId'] });
  // The calendar opens inside the sheet, under the date fields: a sheet never
  // opens on top of another sheet.
  const [picking, setPicking] = useState<DateField | null>(null);
  const { save, saving } = useSaveTrip();
  const revalidate = { shouldValidate: formState.isSubmitted };

  const submit = handleSubmit(async (values) => {
    Keyboard.dismiss();
    const result = await save(values, trip?.id);
    if (result.status === 'saved') onSaved(result.id);
  });

  const togglePicker = (field: DateField) => {
    Keyboard.dismiss();
    setPicking((open) => (open === field ? null : field));
  };

  const pick = (day: Day) => {
    if (picking === 'endDate') {
      setValue('endDate', day, revalidate);
      setPicking(null);
      return;
    }
    // A return date that no longer fits is cleared, and picked next.
    const endFits = endDate !== '' && endDate >= day;
    setValue('startDate', day, revalidate);
    if (!endFits) setValue('endDate', '');
    setPicking(endFits ? null : 'endDate');
  };

  const dateField = (name: DateField, label: string, value: Day | '') => (
    <PickerField
      label={label}
      value={value ? shortDate(value) : null}
      placeholder="Pick a date"
      icon={Calendar}
      error={formState.errors[name]?.message}
      activeColor={picking === name ? theme.primary : undefined}
      onPress={() => togglePicker(name)}
      style={{ flex: 1 }}
    />
  );

  return (
    <View style={{ gap: spacing.lg }}>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            ref={field.ref}
            label="Where to"
            accent={theme.primary}
            autoCapitalize="words"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onFocus={() => setPicking(null)}
            error={fieldState.error?.message}
          />
        )}
      />
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
        {dateField('startDate', 'Leaving', startDate)}
        {dateField('endDate', 'Coming back', endDate)}
      </View>
      {picking !== null && (
        <MonthCalendar
          key={picking}
          value={picking === 'startDate' ? startDate : endDate}
          openOn={startDate}
          today={today}
          accent={theme.primary}
          onPick={pick}
        />
      )}
      {!trip && copySources.length > 0 && (
        <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
          <AppText variant="supporting" style={{ fontWeight: '500' }}>
            Start with
          </AppText>
          <SourceTile
            title="Empty lists"
            detail="Add everything yourself"
            selected={copyFromId === null}
            onPress={() => setValue('copyFromId', null)}
          />
          {copySources.map((source) => (
            <SourceTile
              key={source.id}
              title={`Copy ${source.name}`}
              detail={`${listSizes(source)}, all unticked`}
              selected={copyFromId === source.id}
              onPress={() => setValue('copyFromId', source.id)}
            />
          ))}
        </View>
      )}
      <Button
        label={trip ? 'Save' : 'Create trip'}
        color={theme.primary}
        onPress={() => void submit()}
        disabled={saving}
      />
      {!!onDelete && (
        <Button
          label="Delete trip"
          variant="secondary"
          color={colors.semantic.danger.primary}
          onPress={onDelete}
          disabled={saving}
        />
      )}
    </View>
  );
}

type SourceTileProps = { title: string; detail: string; selected: boolean; onPress: () => void };

function SourceTile({ title, detail, selected, onPress }: SourceTileProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}, ${detail}`}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        minHeight: 56,
        justifyContent: 'center',
        gap: 2,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: radius.md,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: selected ? theme.primary : colors.neutral.border.subtle,
        backgroundColor: selected ? theme.container : colors.neutral.surface.primary,
      }}
    >
      <AppText numberOfLines={1}>{title}</AppText>
      <AppText variant="supporting" tone="secondary" style={{ fontSize: 12 }}>
        {detail}
      </AppText>
    </Pressable>
  );
}
