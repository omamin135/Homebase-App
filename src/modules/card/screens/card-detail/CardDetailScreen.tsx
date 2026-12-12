import { useLocalSearchParams, useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import Building2 from 'lucide-react-native/icons/building-2';
import CalendarClock from 'lucide-react-native/icons/calendar-clock';
import Globe from 'lucide-react-native/icons/globe';
import Mail from 'lucide-react-native/icons/mail';
import MapPin from 'lucide-react-native/icons/map-pin';
import MessageSquare from 'lucide-react-native/icons/message-square';
import Pencil from 'lucide-react-native/icons/pencil';
import Phone from 'lucide-react-native/icons/phone';
import Printer from 'lucide-react-native/icons/printer';
import Smartphone from 'lucide-react-native/icons/smartphone';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { ConfirmDialog } from '../../../../core/ui/components/ConfirmDialog';
import { Screen } from '../../../../core/ui/components/Screen';
import { CardIcon } from '../../components/CardIcon';
import type { Side } from '../../components/SideToggle';
import { ContactKindId } from '../../contact-kind-ids';
import { useCard } from '../../hooks/useCard';
import { useDeleteCard } from '../../hooks/useDeleteCard';
import { addressLines, contactActions, formatPhone, isPhoneKind, mapAction, quickActions, roleLine } from '../../service';
import type { Card as CardRecord } from '../../types';
import { CardViewer } from './CardViewer';
import { PhotoPanel } from './PhotoPanel';
import { QuickActions } from './QuickActions';
import { useOpenLink } from './useOpenLink';

const theme = moduleTheme('card');

const KIND_ICON: Record<string, LucideIcon> = {
  [ContactKindId.Mobile]: Smartphone,
  [ContactKindId.WorkPhone]: Phone,
  [ContactKindId.Office]: Building2,
  [ContactKindId.Appointments]: CalendarClock,
  [ContactKindId.HomePhone]: Phone,
  [ContactKindId.Fax]: Printer,
  [ContactKindId.Email]: Mail,
  [ContactKindId.Website]: Globe,
};

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });

// One card: the scanned photo, quick actions, contact details and where you met.
export function CardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: card, loading, error } = useCard(id);
  const openLink = useOpenLink();
  const [side, setSide] = useState<Side>('front');
  const [viewing, setViewing] = useState(false);
  const edit = () => router.push({ pathname: '/card/[id]/edit', params: { id } });

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { remove, deleting } = useDeleteCard();
  const deleteCard = async (name: string) => {
    const deleted = await remove(id, name);
    setConfirmingDelete(false);
    if (!deleted) return;
    if (router.canGoBack()) router.back();
    else router.replace('/card');
  };

  if (!card) {
    return (
      <Screen title={loading ? '' : 'Card'} back trailing={<CardIcon />}>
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

  const role = roleLine(card);
  const actions = quickActions(card);

  return (
    <Screen title={card.name} back trailing={<HeaderActions onEdit={edit} />}>
      {!!error && <AppText tone="danger">Could not refresh the card. {error}</AppText>}
      <PhotoPanel
        frontImageId={card.frontImageId}
        backImageId={card.backImageId}
        side={side}
        onSideChange={setSide}
        onExpand={() => setViewing(true)}
      />
      {role !== '' && <AppText tone="secondary">{role}</AppText>}
      {actions.length > 0 && <QuickActions actions={actions} onOpen={(url) => void openLink(url)} />}

      <ContactCard card={card} onOpen={(url) => void openLink(url)} />
      <MetCard card={card} />

      <Button
        label="Delete card"
        variant="secondary"
        color={colors.semantic.danger.primary}
        onPress={() => setConfirmingDelete(true)}
        style={{ marginTop: spacing.md }}
      />
      <ConfirmDialog
        visible={confirmingDelete}
        title="Delete this card?"
        message={
          <>
            <AppText tone="secondary" style={{ fontWeight: 'bold' }}>
              {card.name}
            </AppText>{' '}
            and the card photos will be deleted permanently. This can’t be undone.
          </>
        }
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
        destructive
        busy={deleting}
        onConfirm={() => void deleteCard(card.name)}
        onCancel={() => setConfirmingDelete(false)}
      />
      <CardViewer
        visible={viewing}
        name={card.name}
        frontImageId={card.frontImageId}
        backImageId={card.backImageId}
        side={side}
        onSideChange={setSide}
        onClose={() => setViewing(false)}
      />
    </Screen>
  );
}

// The header's right end: one edit button for the whole card (it opens the full
// form, so per-section pencils would all go to the same place), then the module icon.
function HeaderActions({ onEdit }: { onEdit: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Pressable
        onPress={onEdit}
        accessibilityRole='button'
        accessibilityLabel='Edit card'
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{ width: 40, height: 40, borderRadius: radius.pill, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}
      >
        <Pencil size={20} color={theme.primary} strokeWidth={1.75} />
      </Pressable>
      <CardIcon />
    </View>
  );
}

type RowProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  /** Tapping the row opens this link; without one the row is not tappable. */
  url?: string;
  onOpen: (url: string) => void;
  /** A second link shown as a trailing button, such as texting a mobile. */
  trailing?: { url: string; label: string; icon: LucideIcon };
};

function ContactRow({ icon: Icon, label, value, url, onOpen, trailing }: RowProps) {
  const TrailingIcon = trailing?.icon;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Pressable
        onPress={url ? () => onOpen(url) : undefined}
        disabled={!url}
        accessibilityRole={url ? 'link' : 'text'}
        accessibilityLabel={`${label}, ${value}`}
        android_ripple={url ? { color: colors.neutral.ripple.onLight } : undefined}
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          minHeight: 52,
          paddingVertical: spacing.xs,
          borderRadius: radius.md,
          overflow: 'hidden',
        }}
      >
        <Icon size={20} color={colors.neutral.icon.muted} strokeWidth={1.75} />
        <View style={{ flex: 1 }}>
          <AppText variant="supporting" tone="secondary" style={{ fontSize: 12 }}>
            {label}
          </AppText>
          <AppText selectable>{value}</AppText>
        </View>
      </Pressable>
      {!!trailing && !!TrailingIcon && (
        <Pressable
          onPress={() => onOpen(trailing.url)}
          accessibilityRole="button"
          accessibilityLabel={trailing.label}
          android_ripple={{ color: colors.neutral.ripple.onLight }}
          style={{ width: 44, height: 44, marginRight: -spacing.sm, borderRadius: radius.pill, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}
        >
          <TrailingIcon size={20} color={theme.primary} strokeWidth={1.75} />
        </Pressable>
      )}
    </View>
  );
}

function ContactCard({ card, onOpen }: { card: CardRecord; onOpen: (url: string) => void }) {
  const address = addressLines(card);
  const empty = card.methods.length === 0 && address.length === 0;
  return (
    <Card style={{ gap: spacing.xs }}>
      <AppText variant="sectionHeading">Contact</AppText>
      {!!empty && (
        <AppText variant="supporting" tone="secondary" style={{ marginTop: spacing.sm }}>
          No phone numbers, emails or websites yet.
        </AppText>
      )}
      {card.methods.map((m) => {
        const [first, second] = contactActions(m.contactKindId, m.value);
        return (
          <ContactRow
            key={m.id}
            icon={KIND_ICON[m.contactKindId] ?? Phone}
            label={m.kindName}
            value={isPhoneKind(m.contactKindId) ? formatPhone(m.value) : m.value}
            url={first?.url}
            onOpen={onOpen}
            trailing={second?.kind === 'text' ? { url: second.url, label: `Text ${m.value}`, icon: MessageSquare } : undefined}
          />
        );
      })}
      {address.length > 0 && (
        <ContactRow icon={MapPin} label="Address" value={address.join('\n')} url={mapAction(card).url} onOpen={onOpen} />
      )}
    </Card>
  );
}

function MetCard({ card }: { card: CardRecord }) {
  return (
    <Card>
      <AppText variant="sectionHeading">Where you met</AppText>
      <View style={{ gap: 2 }}>
        <AppText style={{ fontWeight: card.metAt ? '600' : '400' }} tone={card.metAt ? 'primary' : 'secondary'}>
          {card.metAt || 'No event or place yet'}
        </AppText>
        <AppText variant="supporting" tone="secondary">
          Added {longDate(card.createDate)}
        </AppText>
      </View>
      {card.notes !== '' && <AppText selectable>{card.notes}</AppText>}
    </Card>
  );
}
