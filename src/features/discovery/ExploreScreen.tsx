import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { recordFirstCatalogLayout } from '@/diagnostics/startupPerformance';
import type { CatalogService } from '@/services/contracts/catalog';
import type { Listing, ListingsService } from '@/services/contracts/listings';
import { Button, Heading, ScreenState } from '@/ui/primitives';
import { useTheme } from '@/ui/theme';
import { layout, radii, spacing, typography } from '@/ui/tokens';
import { ListingCard, type OpenListing } from './ListingCard';
import { useSavedSession, type SavedSession } from './savedSession';
import { usePagedRead } from '@/features/shared/usePagedRead';
import { useRead } from '@/features/shared/useRead';

type FilterProps = {
  title: string;
  selected: string | undefined;
  options: readonly { id: string; name: string }[];
  onChange: (value: string | undefined) => void;
};

const noListings: readonly Listing[] = [];

export function ExploreScreen({
  catalog,
  listings,
  marketRevision,
  session,
  onOpenListing,
  onOpenSaved,
  onOpenWanted,
  onOpenCreate,
  onSignOut,
  onOpenDemo,
}: {
  catalog: CatalogService;
  listings: ListingsService;
  marketRevision: number;
  session: SavedSession;
  onOpenListing: OpenListing;
  onOpenSaved: () => void;
  onOpenWanted: () => void;
  onOpenCreate: () => void;
  onSignOut: () => void;
  onOpenDemo?: () => void;
}) {
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string>();
  const [regionId, setRegionId] = useState<string>();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const deferredSearch = useDeferredValue(search.trim());
  const query = useMemo(
    () => ({
      search: deferredSearch,
      ...(categoryId && { categoryId }),
      ...(regionId && { regionId }),
    }),
    [categoryId, deferredSearch, regionId],
  );

  const readCategories = useCallback(
    (signal: AbortSignal) => catalog.listCategories(signal),
    [catalog],
  );
  const readRegions = useCallback(() => catalog.listRegions(), [catalog]);
  const categories = useRead(readCategories, { enabled: filtersOpen });
  const regions = useRead(readRegions, { enabled: filtersOpen });
  const { result, page, retry, loadMore, pageStatus } = usePagedRead(
    listings.browseListings,
    query,
    marketRevision,
  );
  const visibleListings = useMemo(() => {
    const items = page?.items ?? noListings;
    return session.blockedPersonIds.size
      ? items.filter(({ seller }) => !session.blockedPersonIds.has(seller.id))
      : items;
  }, [session.blockedPersonIds, page]);
  const currentSaved = useSavedSession(session);
  const selectedCount = Number(Boolean(categoryId)) + Number(Boolean(regionId));
  const filtered = Boolean(search.trim() || selectedCount);
  const savedIds = useMemo(() => {
    return currentSaved.result?.ok
      ? new Set(currentSaved.result.data.map(({ id }) => id))
      : undefined;
  }, [currentSaved.result]);

  function clearFilters() {
    setSearch('');
    setCategoryId(undefined);
    setRegionId(undefined);
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.canvas }]}>
      <FlatList
        contentContainerStyle={styles.container}
        data={visibleListings}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        keyExtractor={(listing) => listing.id}
        renderItem={({ item, index }) => (
          <ListingCard
            listing={item}
            session={session}
            isSaved={savedIds?.has(item.id)}
            onOpen={onOpenListing}
            onLayout={index === 0 ? recordFirstCatalogLayout : undefined}
            measureOrigin
          />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.topBar}>
              <Text style={[styles.wordmark, { color: colors.accent }]}>Resale</Text>
              <Button onPress={onOpenSaved}>Saved</Button>
            </View>
            <View style={styles.intro}>
              <Heading>Explore</Heading>
              <ScreenState>Find secondhand goods near you.</ScreenState>
            </View>
            <View style={styles.controls}>
              <Button onPress={onOpenWanted}>Wanted</Button>
              <Button primary onPress={onOpenCreate}>
                Create
              </Button>
            </View>
            <View style={styles.searchArea}>
              <Text style={[typography.label, { color: colors.text }]}>Search listings</Text>
              <TextInput
                accessibilityLabel="Search listings"
                placeholder="Try camera or lamp"
                placeholderTextColor={colors.muted}
                autoCorrect={false}
                autoCapitalize="none"
                clearButtonMode="while-editing"
                returnKeyType="search"
                maxLength={100}
                value={search}
                onChangeText={setSearch}
                style={[
                  styles.search,
                  {
                    color: colors.text,
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              />
              <View style={styles.controls}>
                <Button selected={filtersOpen} onPress={() => setFiltersOpen((open) => !open)}>
                  {selectedCount ? `Filters (${selectedCount})` : 'Filters'}
                </Button>
                {filtered && <Button onPress={clearFilters}>Clear search and filters</Button>}
              </View>
            </View>
            {filtersOpen && (
              <View
                style={[
                  styles.filters,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                {categories.result?.ok ? (
                  <FilterOptions
                    title="Category"
                    options={categories.result.data}
                    selected={categoryId}
                    onChange={setCategoryId}
                  />
                ) : (
                  <View style={styles.group}>
                    <ScreenState busy={!categories.result}>
                      {categories.result ? 'Couldn’t load categories.' : 'Loading categories…'}
                    </ScreenState>
                    {categories.result && (
                      <Button onPress={categories.retry}>Retry categories</Button>
                    )}
                  </View>
                )}
                {regions.result?.ok ? (
                  <FilterOptions
                    title="Region"
                    options={regions.result.data}
                    selected={regionId}
                    onChange={setRegionId}
                  />
                ) : (
                  <View style={styles.group}>
                    <ScreenState busy={!regions.result}>
                      {regions.result ? 'Couldn’t load regions.' : 'Loading regions…'}
                    </ScreenState>
                    {regions.result && <Button onPress={regions.retry}>Retry regions</Button>}
                  </View>
                )}
              </View>
            )}
            <Heading section>{filtered ? 'Search results' : 'Recently listed'}</Heading>
            {currentSaved.result && !currentSaved.result.ok && (
              <View style={styles.group}>
                <ScreenState>Couldn’t check saved listings.</ScreenState>
                <Button onPress={currentSaved.retry}>Retry saved listings</Button>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.group}>
            {!result ? (
              <ScreenState busy>Loading listings…</ScreenState>
            ) : !result.ok ? (
              <>
                <ScreenState>Couldn’t load listings.</ScreenState>
                <Button onPress={retry}>Try again</Button>
              </>
            ) : (
              <>
                <ScreenState>
                  {filtered ? 'No listings match your search.' : 'No listings are available yet.'}
                </ScreenState>
                {filtered && <Button onPress={clearFilters}>Show all listings</Button>}
              </>
            )}
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {page?.nextCursor && (
              <>
                {pageStatus === 'error' && <ScreenState>Couldn’t load more listings.</ScreenState>}
                <Button disabled={pageStatus === 'loading'} onPress={() => void loadMore()}>
                  {pageStatus === 'loading'
                    ? 'Loading more…'
                    : pageStatus === 'error'
                      ? 'Retry loading more'
                      : 'Load more listings'}
                </Button>
              </>
            )}
            {session.viewer && (
              <Button onPress={onSignOut}>{`Sign out of demo (${session.viewer.alias})`}</Button>
            )}
            {onOpenDemo && <Button onPress={onOpenDemo}>Demo controls</Button>}
          </View>
        }
      />
    </SafeAreaView>
  );
}

function FilterOptions({ title, selected, options, onChange }: FilterProps) {
  if (!options.length) return null;

  return (
    <View style={styles.group}>
      <Heading section>{title}</Heading>
      <View style={styles.controls}>
        <Button
          label={`All ${title.toLowerCase()} options`}
          selected={!selected}
          onPress={() => onChange(undefined)}
        >
          All
        </Button>
        {options.map(({ id, name }) => (
          <Button key={id} selected={selected === id} onPress={() => onChange(id)}>
            {name}
          </Button>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: layout.contentMaxWidth,
    paddingHorizontal: layout.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  header: { gap: spacing.lg },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  wordmark: { ...typography.section, fontWeight: '700' },
  intro: { gap: spacing.xs },
  group: { gap: spacing.sm },
  searchArea: { gap: spacing.sm },
  search: {
    ...typography.body,
    borderWidth: 1,
    borderRadius: radii.control,
    minHeight: layout.touchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filters: { borderWidth: 1, borderRadius: radii.card, padding: spacing.md, gap: spacing.md },
  footer: { paddingTop: spacing.sm, gap: spacing.md },
});
