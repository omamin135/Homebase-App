import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Controller, FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { Keyboard, View } from 'react-native';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AddRowButton } from '../../../../core/ui/components/AddRowButton';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { TextField } from '../../../../core/ui/components/TextField';
import { CardIcon } from '../../components/CardIcon';
import { ContactKindId } from '../../contact-kind-ids';
import { formatPhone, isPhoneKind } from '../../service';
import { useCardForm } from '../../hooks/useCardForm';
import type { PhotoState } from '../../hooks/photo';
import { useSaveCard } from '../../hooks/useSaveCard';
import { useScanCard } from '../../hooks/useScanCard';
import type { CardFormValues, ContactKind } from '../../types';
import { cardFormResolver } from './cardFormResolver';
import { ContactMethodRow } from './ContactMethodRow';
import { KindSheet } from './KindSheet';
import { PhotoSlots } from './PhotoSlots';

const theme = moduleTheme('card');

/** /card/new: a new card. With `?scan=1` the scanner opens straight away. */
export function NewCardScreen() {
  const { scan } = useLocalSearchParams<{ scan?: string }>();
  return <CardFormScreen scanOnOpen={scan === '1'} />;
}

/** /card/[id]/edit: change a saved card. */
export function EditCardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CardFormScreen cardId={id} scanOnOpen={false} />;
}

type Props = { cardId?: string; scanOnOpen: boolean };

// Loads the starting values, then shows the form once they are in.
function CardFormScreen({ cardId, scanOnOpen }: Props) {
  const title = cardId === undefined ? 'New card' : 'Edit card';
  const { data, loading, error } = useCardForm(cardId);

  if (!data) {
    return (
      <Screen title={title} back trailing={<CardIcon />}>
        {!!error && <AppText tone="danger">Could not load the card. {error}</AppText>}
        {!loading && !error && (
          <Card>
            <AppText variant="sectionHeading">Card not found</AppText>
            <AppText variant="supporting" tone="secondary">
              It may have been deleted.
            </AppText>
          </Card>
        )}
      </Screen>
    );
  }

  return (
    <CardForm
      title={title}
      cardId={cardId}
      scanOnOpen={scanOnOpen}
      initialValues={data.values}
      kinds={data.kinds}
      initialFront={data.frontImageId ? { kind: 'saved', imageId: data.frontImageId } : null}
      initialBack={data.backImageId ? { kind: 'saved', imageId: data.backImageId } : null}
    />
  );
}

type FormProps = Props & {
  title: string;
  initialValues: CardFormValues;
  kinds: ContactKind[];
  initialFront: PhotoState;
  initialBack: PhotoState;
};

// The kind a new contact row starts as: the first of mobile, email, website the card lacks.
function nextKind(methods: CardFormValues['methods']): string {
  const used = new Set(methods.map((m) => m.contactKindId));
  return [ContactKindId.Mobile, ContactKindId.Email, ContactKindId.Website].find((k) => !used.has(k)) ?? ContactKindId.WorkPhone;
}

function CardForm({ title, cardId, scanOnOpen, initialValues, kinds, initialFront, initialBack }: FormProps) {
  const router = useRouter();
  const form = useForm<CardFormValues>({ defaultValues: initialValues, resolver: cardFormResolver });
  const { control, handleSubmit, getValues, setValue, formState } = form;
  const methods = useFieldArray({ control, name: 'methods' });

  const [front, setFront] = useState<PhotoState>(initialFront);
  const [back, setBack] = useState<PhotoState>(initialBack);
  const { scan, scanning } = useScanCard();
  const { save, saving } = useSaveCard();
  // The contact row whose type is being picked, or null when the sheet is closed.
  const [kindRow, setKindRow] = useState<number | null>(null);

  // The front scan may include the back as a second page.
  const scanFront = async () => {
    const pages = await scan(2);
    if (!pages) return;
    setFront({ kind: 'new', uri: pages[0] });
    if (pages[1]) setBack({ kind: 'new', uri: pages[1] });
  };
  const scanBack = async () => {
    const pages = await scan(1);
    if (pages) setBack({ kind: 'new', uri: pages[0] });
  };

  // "Scan a card" on the list opens the scanner as soon as the form is up.
  const scannedOnOpen = useRef(false);
  useEffect(() => {
    if (!scanOnOpen || scannedOnOpen.current) return;
    scannedOnOpen.current = true;
    void scanFront();
    // Only once, when the form first opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanOnOpen]);

  const submit = handleSubmit(async (values) => {
    Keyboard.dismiss();
    const result = await save(values, { front, back }, cardId);
    if (result.status !== 'saved') return;
    if (cardId === undefined) router.replace({ pathname: '/card/[id]', params: { id: result.id } });
    else if (router.canGoBack()) router.back();
    else router.replace({ pathname: '/card/[id]', params: { id: result.id } });
  });

  const text = (name: Exclude<keyof CardFormValues, 'methods'>, label: string, extra?: object) => (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          label={label}
          accent={theme.primary}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          {...extra}
        />
      )}
    />
  );

  return (
    <Screen title={title} back trailing={<CardIcon />}>
      <PhotoSlots
        front={front}
        back={back}
        scanning={scanning}
        onScanFront={() => void scanFront()}
        onScanBack={() => void scanBack()}
        onRemoveFront={() => setFront(null)}
        onRemoveBack={() => setBack(null)}
      />

      <Card>
        {text('name', 'Name', { placeholder: 'Full name', autoCapitalize: 'words' })}
        {text('jobTitle', 'Job title', { autoCapitalize: 'words' })}
        {text('company', 'Company', { autoCapitalize: 'words' })}
      </Card>

      <FormProvider {...form}>
        <Card>
          <AppText variant="sectionHeading">Contact</AppText>
          {methods.fields.map((field, index) => (
            <ContactMethodRow
              key={field.id}
              index={index}
              kinds={kinds}
              onPickKind={() => setKindRow(index)}
              onRemove={() => methods.remove(index)}
            />
          ))}
          <AddRowButton
            label="Add phone, email or website"
            accent={theme.primary}
            onPress={() => methods.append({ contactKindId: nextKind(getValues('methods')), value: '' })}
          />
        </Card>
      </FormProvider>

      <Card>
        <AppText variant="sectionHeading">Address</AppText>
        {text('addressLine1', 'Street', { placeholder: '123 Main St', autoCapitalize: 'words' })}
        {text('addressLine2', 'Suite or unit', { placeholder: 'Suite 200', autoCapitalize: 'words' })}
        {text('city', 'City', { autoCapitalize: 'words' })}
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          {text('state', 'State', { placeholder: 'CA', autoCapitalize: 'characters', style: { flex: 1 } })}
          {text('postalCode', 'ZIP', { placeholder: '94110', keyboardType: 'number-pad', maxLength: 10, style: { flex: 1 } })}
        </View>
      </Card>

      <Card>
        <AppText variant="sectionHeading">Where you met</AppText>
        {text('metAt', 'Event or place', { placeholder: 'e.g. Design Week 2026' })}
        {text('notes', 'Notes', { multiline: true, placeholder: 'What you talked about, what to follow up on' })}
      </Card>

      <Button
        label={saving ? 'Saving…' : 'Save card'}
        color={theme.primary}
        disabled={saving || scanning || formState.isSubmitting}
        onPress={() => void submit()}
      />

      <KindSheet
        visible={kindRow !== null}
        kinds={kinds}
        selectedKindId={kindRow === null ? null : getValues(`methods.${kindRow}.contactKindId`)}
        onSelect={(kindId) => {
          if (kindRow !== null) {
            setValue(`methods.${kindRow}.contactKindId`, kindId, { shouldValidate: formState.isSubmitted });
            // A value typed under another type picks up the phone format when it becomes a phone.
            if (isPhoneKind(kindId)) setValue(`methods.${kindRow}.value`, formatPhone(getValues(`methods.${kindRow}.value`)));
          }
          setKindRow(null);
        }}
        onClose={() => setKindRow(null)}
      />
    </Screen>
  );
}
