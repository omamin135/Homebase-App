import { useState } from 'react';
import type { Day } from '../../../core/days';
import { moduleTheme } from '../../../core/theme';
import { BottomSheet } from '../../../core/ui/components/BottomSheet';
import { MonthCalendar } from '../../../core/ui/components/MonthCalendar';

const theme = moduleTheme('subscription');

type Props = {
  visible: boolean;
  title: string;
  /** The picked day, or '' for none (the calendar then opens on this month). */
  value: Day | '';
  today: Day;
  onPick: (day: Day) => void;
  onClose: () => void;
};

// A month calendar in a bottom sheet. The parent closes the sheet when a day is picked.
export function DateSheet({ visible, title, value, today, onPick, onClose }: Props) {
  // Each time the sheet opens, a fresh calendar shows the picked day's month.
  // Adjusted while rendering rather than in an effect, so there is no extra pass.
  const [wasVisible, setWasVisible] = useState(visible);
  const [openId, setOpenId] = useState(0);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setOpenId(openId + 1);
  }

  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <MonthCalendar key={openId} value={value} today={today} accent={theme.primary} onPick={onPick} />
    </BottomSheet>
  );
}
