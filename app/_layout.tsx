import House from 'lucide-react-native/icons/house';
import Settings from 'lucide-react-native/icons/settings';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { moduleRegistry } from '../src/core/module-registry';
import { colors } from '../src/core/theme';
import { NavTab } from '../src/core/ui/navigation/NavTab';

// Root layout: page content with a fixed bottom tab bar under it.
// TabTriggers must be direct children of TabList, so the bar is defined here.
export default function RootLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs style={{ flex: 1, backgroundColor: colors.neutral.background.primary }}>
      <TabSlot style={{ flex: 1 }} />
      <TabList
        style={{
          flexDirection: 'row',
          // Only the system safe area; tabs carry their own vertical space.
          paddingBottom: insets.bottom,
          backgroundColor: colors.neutral.surface.primary,
          borderTopWidth: 1,
          borderTopColor: colors.neutral.border.subtle,
        }}
      >
        <TabTrigger name="home" href="/" asChild>
          <NavTab label="Home" icon={House} />
        </TabTrigger>
        <TabTrigger name="settings" href="/settings" asChild>
          <NavTab label="Settings" icon={Settings} />
        </TabTrigger>
        {/* A route only exists in the tab navigator if it has a trigger, so each
            module gets a hidden one. Without it, navigating to the module bounces
            back to Home. Hidden triggers take no space in the bar. */}
        {moduleRegistry.map((m) => (
          <TabTrigger key={m.id} name={m.id} href={m.route} style={{ display: 'none' }} />
        ))}
      </TabList>
    </Tabs>
  );
}
