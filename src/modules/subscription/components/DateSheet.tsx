import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';
import { BottomSheet } from '../../../core/ui/components/BottomSheet';
import { MONTHS, dayParts, daysInMonth, isDay, weekday } from '../service';
import type { Day } from '../types';

const theme = moduleTheme('subscription');
const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const CELL = 44;

type Props = {
  visible: boolean;
  title: string;
  /** The picked day, or '' for none (the calendar then opens on this month). */
  value: Day | '';
  today: Day;
  onPick: (day: Day) => void;
  onClose: () => void;
};

const dayOf = (y: number, m: number, d: number): Day =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

// A month calendar in a bottom sheet. Tapping a day picks it and closes the sheet.
// Built here rather than with the platform date dialog so it follows the design tokens.
export function DateSheet({ visible, title, value, today, onPick, onClose }: Props) {
  const start = dayParts(isDay(value) ? value : today);
  const [month, setMonth] = useState({ y: start.y, m: start.m });

  // Each time the sheet opens, show the picked day's month (or this month).
  // Adjusted while rendering rather than in an effect, so there is no extra pass.
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setMonth({ y: start.y, m: start.m });
  }

  const step = (by: number) =>
    setMonth(({ y, m }) => {
      const total = m - 1 + by;
      return { y: y + Math.floor(total / 12), m: (((total % 12) + 12) % 12) + 1 };
    });

  // Leading blanks for the weekday the month starts on, then the days.
  const lead = weekday(dayOf(month.y, month.m, 1));
  const count = daysInMonth(month.y, month.m);
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <MonthButton label="Previous month" onPress={() => step(-1)} icon="left" />
        <AppText style={{ fontWeight: '600' }}>
          {MONTHS[month.m - 1]} {month.y}
        </AppText>
        <MonthButton label="Next month" onPress={() => step(1)} icon="right" />
      </View>

      <View>
        <View style={{ flexDirection: 'row' }}>
          {WEEKDAY_LETTERS.map((letter, i) => (
            <AppText
              key={i}
              variant="supporting"
              tone="secondary"
              style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '500' }}
            >
              {letter}
            </AppText>
          ))}
        </View>
        {weeks.map((week, w) => (
          <View key={w} style={{ flexDirection: 'row' }}>
            {week.map((d, i) => {
              if (d === null) return <View key={i} style={{ flex: 1, height: CELL }} />;
              const day = dayOf(month.y, month.m, d);
              const selected = day === value;
              const isToday = day === today;
              return (
                <View key={i} style={{ flex: 1, height: CELL, alignItems: 'center', justifyContent: 'center' }}>
                  <Pressable
                    onPress={() => onPick(day)}
                    accessibilityRole="button"
                    accessibilityLabel={`${MONTHS[month.m - 1]} ${d}, ${month.y}${isToday ? ', today' : ''}`}
                    accessibilityState={{ selected }}
                    android_ripple={{ color: selected ? colors.neutral.ripple.onDark : colors.neutral.ripple.onLight }}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: radius.pill,
                      overflow: 'hidden',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: selected ? theme.primary : 'transparent',
                      borderWidth: isToday && !selected ? 1 : 0,
                      borderColor: theme.primary,
                    }}
                  >
                    <AppText tone={selected ? 'inverse' : 'primary'} style={{ fontWeight: selected || isToday ? '600' : '400' }}>
                      {d}
                    </AppText>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </BottomSheet>
  );
}

function MonthButton({ label, onPress, icon }: { label: string; onPress: () => void; icon: 'left' | 'right' }) {
  const Icon = icon === 'left' ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        width: 44,
        height: 44,
        borderRadius: radius.pill,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: -spacing.sm,
      }}
    >
      <Icon size={22} color={colors.neutral.text.primary} strokeWidth={1.75} />
    </Pressable>
  );
}
