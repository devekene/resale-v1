import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatPrice } from '@/domain/listing';
import { SelectionField } from '@/features/shared/SelectionField';
import { usePagedRead } from '@/features/shared/usePagedRead';
import type { CatalogService } from '@/services/contracts/catalog';
import type { WantedRequest, WantedService } from '@/services/contracts/marketplace';
import { Button, Heading, Screen, ScreenState } from '@/ui/primitives';
import { useTheme } from '@/ui/theme';
import { layout, radii, spacing, typography } from '@/ui/tokens';
import { useTaxonomy } from './useTaxonomy';

export function formatRequestBudget({ minBudget, maxBudget }: WantedRequest) {
  if (minBudget && maxBudget) return `${formatPrice(minBudget)}–${formatPrice(maxBudget)}`;
  if (maxBudget) return `Up to ${formatPrice(maxBudget)}`;
  if (minBudget) return `From ${formatPrice(minBudget)}`;
  return 'Budget open';
}

export function WantedScreen({
  catalog,
  wanted,
  revision,
  blockedPersonIds,
  onBack,
  onPost,
  onActivity,
  onOpen,
}: {
  catalog: CatalogService;
  wanted: WantedService;
  revision: number;
  blockedPersonIds: ReadonlySet<string>;
  onBack: () => void;
  onPost: () => void;
  onActivity: () => void;
  onOpen: (id: string) => void;
}) {
  const [categoryId, setCategory] = useState('');
  const [regionId, setRegion] = useState('');
  const taxonomy = useTaxonomy(catalog);
  const query = useMemo(
    () => ({
      ...(categoryId && { categoryId }),
      ...(regionId && { regionId }),
    }),
    [categoryId, regionId],
  );
  const { result, page, pageStatus, retry, loadMore } = usePagedRead(
    wanted.browseRequests,
    query,
    revision,
  );

  const visibleRequests =
    page?.items.filter(({ requester }) => !blockedPersonIds.has(requester.id)) ?? [];

  function clearFilters() {
    setCategory('');
    setRegion('');
  }

  return (
    <Screen>
      <Button onPress={onBack}>Back to Explore</Button>
      <Heading>Wanted</Heading>
      <View style={styles.actions}>
        <Button primary onPress={onPost}>
          Post a request
        </Button>
        <Button onPress={onActivity}>My activity</Button>
      </View>
      <View style={styles.filters}>
        {taxonomy.loading && <ScreenState busy>Loading filters…</ScreenState>}
        {taxonomy.error && <Button onPress={taxonomy.retry}>Retry filters</Button>}
        {taxonomy.categories.length > 0 && (
          <SelectionField
            label="Category"
            options={taxonomy.categories}
            value={categoryId}
            onChange={setCategory}
            clearLabel="All categories"
          />
        )}
        {taxonomy.regions.length > 0 && (
          <SelectionField
            label="Region"
            options={taxonomy.regions}
            value={regionId}
            onChange={setRegion}
            clearLabel="All regions"
          />
        )}
      </View>
      {!result ? (
        <ScreenState busy>Loading requests…</ScreenState>
      ) : !result.ok ? (
        <>
          <ScreenState>Couldn’t load requests.</ScreenState>
          <Button onPress={retry}>Try again</Button>
        </>
      ) : !visibleRequests.length ? (
        <>
          <ScreenState>
            {categoryId || regionId
              ? 'No open requests match these filters.'
              : 'There are no open requests yet.'}
          </ScreenState>
          {Boolean(categoryId || regionId) && <Button onPress={clearFilters}>Clear filters</Button>}
        </>
      ) : (
        <>
          {visibleRequests.map((request) => (
            <RequestCard key={request.id} request={request} open={() => onOpen(request.id)} />
          ))}
          {page?.nextCursor && (
            <Button disabled={pageStatus === 'loading'} onPress={() => void loadMore()}>
              {pageStatus === 'error'
                ? 'Retry loading more'
                : pageStatus === 'loading'
                  ? 'Loading more…'
                  : 'Load more requests'}
            </Button>
          )}
        </>
      )}
    </Screen>
  );
}

function RequestCard({ request, open }: { request: WantedRequest; open: () => void }) {
  const { colors } = useTheme();
  const budget = formatRequestBudget(request);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${request.title}, ${request.region.name}, ${budget}`}
      onPress={open}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: pressed ? colors.pressed : colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[typography.metadata, { color: colors.muted }]}>{request.region.name}</Text>
      <Text style={[typography.section, { color: colors.text }]}>{request.title}</Text>
      <Text style={[typography.price, { color: colors.accent }]}>{budget}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filters: { gap: spacing.md },
  card: {
    minHeight: layout.touchTarget,
    borderWidth: 1,
    borderRadius: radii.card,
    padding: spacing.md,
    gap: spacing.xs,
  },
});
