import { useCanGoBack, useLocalSearchParams, useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { isMarketplaceId } from '@/domain/marketplace';
import { ListingDetailScreen } from '@/features/discovery/ListingDetailScreen';
import { usePhotoOrigins } from '@/features/discovery/PhotoOrigins';

export default function ListingDetailRoute() {
  const { listingId } = useLocalSearchParams<{ listingId: string }>();
  const id = isMarketplaceId(listingId) ? listingId : undefined;
  const services = useAppServices();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const { origin } = usePhotoOrigins();

  return (
    <ListingDetailScreen
      id={id}
      origin={origin?.id === id ? origin : undefined}
      listings={services.listings}
      revision={services.marketRevision}
      session={services}
      onSafety={(action, { kind, id: targetId }) =>
        router.push({ pathname: '/safety', params: { action, kind, targetId } })
      }
      onBack={() => (canGoBack ? router.back() : router.replace('/explore'))}
    />
  );
}
