import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { isMarketplaceId } from '@/domain/marketplace';
import { IncomingOffersScreen } from '@/features/marketplace/RequestDetailScreen';

export default function IncomingOffersRoute() {
  const { requestId } = useLocalSearchParams<{ requestId: string }>();
  const router = useRouter();
  const services = useAppServices();

  return (
    <IncomingOffersScreen
      id={isMarketplaceId(requestId) ? requestId : undefined}
      offers={services.offers}
      viewerId={services.viewer?.id}
      revision={services.marketRevision}
      privacyRevision={services.privacyRevision}
      onSafety={(action, { kind, id: targetId }) =>
        router.push({ pathname: '/safety', params: { action, kind, targetId } })
      }
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/wanted'))}
      onListing={(listingId) =>
        router.push({ pathname: '/listings/[listingId]', params: { listingId } })
      }
    />
  );
}
