import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Button } from '../../../../core/ui/components/Button';
import { Card } from '../../../../core/ui/components/Card';
import { Screen } from '../../../../core/ui/components/Screen';
import { SearchField } from '../../../../core/ui/components/SearchField';
import { CardIcon } from '../../components/CardIcon';
import { useCards } from '../../hooks/useCards';
import { filterCards } from '../../service';
import { CardRow, listCardStyle } from './CardRow';

const theme = moduleTheme('card');

// The Cards module's main page: search, add buttons, then every card, newest first.
export function CardListScreen() {
  const router = useRouter();
  const { data: cards, loading, error } = useCards();
  const [query, setQuery] = useState('');
  const shown = useMemo(() => filterCards(cards ?? [], query), [cards, query]);
  const searching = query.trim() !== '';

  const open = (id: string) => router.push({ pathname: '/card/[id]', params: { id } });

  return (
    <Screen
      title="Cards"
      back
      trailing={<CardIcon />}
      subheader={
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, company, notes"
          accent={theme}
        />
      }
    >
      {!!error && <AppText tone="danger">Could not load your cards. {error}</AppText>}

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Button
          label="Scan a card"
          color={theme.primary}
          onPress={() => router.push({ pathname: '/card/new', params: { scan: '1' } })}
          style={{ flex: 1 }}
        />
        <Button
          label="Type it in"
          variant="secondary"
          onPress={() => router.push('/card/new')}
          style={{ flex: 1 }}
        />
      </View>

      {!!cards && cards.length === 0 && !loading && (
        <Card>
          <AppText variant="sectionHeading">No cards yet</AppText>
          <AppText variant="supporting" tone="secondary">
            Scan a business card and it will show up here.
          </AppText>
        </Card>
      )}

      {!!cards && cards.length > 0 && (
        <>
          <AppText variant="supporting" tone="secondary">
            {searching
              ? `${shown.length} of ${cards.length} cards`
              : cards.length === 1
                ? '1 card'
                : `${cards.length} cards`}
          </AppText>
          {shown.length > 0 ? (
            <Card style={listCardStyle}>
              {shown.map((card, index) => (
                <CardRow key={card.id} card={card} divider={index > 0} onPress={() => open(card.id)} />
              ))}
            </Card>
          ) : (
            <AppText tone="secondary">No cards match “{query.trim()}”.</AppText>
          )}
        </>
      )}
    </Screen>
  );
}
