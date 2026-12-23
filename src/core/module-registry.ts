import type { Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import ChefHat from 'lucide-react-native/icons/chef-hat';
import Contact from 'lucide-react-native/icons/contact';
import CreditCard from 'lucide-react-native/icons/credit-card';
import Luggage from 'lucide-react-native/icons/luggage';
import ShoppingCart from 'lucide-react-native/icons/shopping-cart';
import type { ModuleKey } from './theme';

export type ModuleDefinition = {
  id: string;
  name: string;
  /** Key into colors.modules */
  theme: ModuleKey;
  /** Lucide icon shown in the dashboard card's icon well */
  icon: LucideIcon;
  /** Expo Router path of the module's entry screen */
  route: Href;
  /** Short line shown on the dashboard card */
  description?: string;
};

// Each module adds itself here. The dashboard renders whatever is registered.
export const moduleRegistry: ModuleDefinition[] = [
  {
    id: 'recipe',
    name: 'Recipes',
    theme: 'recipe',
    icon: ChefHat,
    route: '/recipe',
    description: 'Save and browse your recipes',
  },
  {
    id: 'card',
    name: 'Cards',
    theme: 'card',
    icon: Contact,
    route: '/card',
    description: 'Business cards you have collected',
  },
  {
    id: 'subscription',
    name: 'Subscriptions',
    theme: 'subscription',
    icon: CreditCard,
    route: '/subscription',
    description: 'What you pay for and when it next charges',
  },
  {
    id: 'shopping',
    name: 'Shopping list',
    theme: 'shopping',
    icon: ShoppingCart,
    route: '/shopping',
    description: 'What to pick up next time you shop',
  },
  {
    id: 'travel',
    name: 'Travel',
    theme: 'travel',
    icon: Luggage,
    route: '/travel',
    description: 'Packing lists and to-dos for your trips',
  },
];
