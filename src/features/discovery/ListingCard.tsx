import { useRef, type ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { HostInstance } from 'react-native';
import { formatCondition, formatPrice } from '@/domain/listing';
import type { Listing } from '@/services/contracts/listings';
import { useMotion } from '@/ui/motion';
import { useTheme } from '@/ui/theme';
import { layout, radii, spacing, typography } from '@/ui/tokens';
import { ListingPhoto } from './ListingPhoto';
import { ListingSaveButton } from './ListingSaveButton';
import type { PhotoFrame } from './PhotoOrigins';

export type OpenListing = (id: string, frame?: PhotoFrame) => void;

export function ListingCard({
  listing,
  isSaved,
  session,
  onOpen,
  measureOrigin = false,
  onLayout,
}: Omit<ComponentProps<typeof ListingSaveButton>, 'listing'> & {
  listing: Listing;
  onOpen: OpenListing;
  measureOrigin?: boolean;
  onLayout?: (() => void) | undefined;
}) {
  const { colors } = useTheme();
  const { reduceMotion } = useMotion();
  const { height: windowHeight } = useWindowDimensions();
  const photoFrame = useRef<HostInstance>(null);
  const opening = useRef(false);
  const photo = listing.photos[0];
  const price = formatPrice(listing.price);
  const condition = formatCondition(listing.condition);

  function open() {
    if (!measureOrigin || reduceMotion || !photo || !photoFrame.current) {
      onOpen(listing.id);
      return;
    }
    if (opening.current) return;
    opening.current = true;
    const timeout = setTimeout(() => finish(), 80);

    function finish(frame?: PhotoFrame) {
      if (!opening.current) return;
      opening.current = false;
      clearTimeout(timeout);
      onOpen(listing.id, frame);
    }

    photoFrame.current.measureInWindow((x, y, width, height) => {
      const visible = y >= 0 && y + height <= windowHeight && width > 0 && height > 0;
      finish(visible ? { x, y, width, height } : undefined);
    });
  }

  return (
    <View
      onLayout={onLayout}
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${listing.title}, ${price}, ${condition}, ${listing.region.name}`}
        accessibilityHint="Opens listing details"
        onPress={open}
        style={({ pressed }) => pressed && { backgroundColor: colors.pressed }}
      >
        <ListingPhoto photo={photo} frameRef={photoFrame} />
        <View style={styles.summary}>
          <Text style={[typography.metadata, { color: colors.muted }]}>
            {listing.region.name} · {condition}
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>{listing.title}</Text>
          <Text style={[typography.price, { color: colors.text }]}>{price}</Text>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <ListingSaveButton listing={listing} session={session} isSaved={isSaved} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.card, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
  summary: { paddingHorizontal: spacing.md, paddingTop: spacing.md, gap: spacing.xs },
  title: { fontSize: typography.section.fontSize, fontWeight: '600' },
  actions: { padding: spacing.md, minHeight: layout.touchTarget },
});
