import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { isMarketplaceId } from '@/domain/marketplace';
import { RequestDetailScreen } from '@/features/marketplace/RequestDetailScreen';

export default function RequestRoute() {
  const { requestId } = useLocalSearchParams<{ requestId: string }>();
  const id = isMarketplaceId(requestId) ? requestId : undefined;
  const router = useRouter();
  const services = useAppServices();

  return (
    <RequestDetailScreen
      id={id}
      viewerId={services.viewer?.id}
      wanted={services.wanted}
      offers={services.offers}
      revision={services.marketRevision}
      privacyRevision={services.privacyRevision}
      historyRevision={services.historyRevision}
      blockedPersonIds={services.blockedPersonIds}
      onSafety={(action, { kind, id: targetId }) =>
        router.push({ pathname: '/safety', params: { action, kind, targetId } })
      }
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/wanted'))}
      onOffer={() => {
        if (id) router.push({ pathname: '/wanted/[requestId]/offer', params: { requestId: id } });
      }}
      onIncoming={() => {
        if (id) router.push({ pathname: '/wanted/[requestId]/offers', params: { requestId: id } });
      }}
      onListing={(listingId) =>
        router.push({ pathname: '/listings/[listingId]', params: { listingId } })
      }
    />
  );
}
