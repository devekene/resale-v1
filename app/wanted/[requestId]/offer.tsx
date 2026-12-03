import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { isMarketplaceId } from '@/domain/marketplace';
import { OfferDraft } from '@/features/marketplace/OfferDraft';
import { MarketplaceSignIn, MarketplaceUnavailable } from '@/features/marketplace/sessionAccess';

export default function OfferRoute() {
  const { requestId } = useLocalSearchParams<{ requestId: string }>();
  const router = useRouter();
  const services = useAppServices();
  const onBack = () => (router.canGoBack() ? router.back() : router.replace('/wanted'));

  if (!isMarketplaceId(requestId))
    return <MarketplaceUnavailable onBack={onBack}>Request unavailable</MarketplaceUnavailable>;
  if (!services.viewer) return <MarketplaceSignIn session={services} onBack={onBack} />;

  return (
    <OfferDraft
      key={`${services.viewer.id}/${requestId}`}
      id={requestId}
      viewerId={services.viewer.id}
      privacyRevision={services.privacyRevision}
      wanted={services.wanted}
      offers={services.offers}
      listings={services.listings}
      onBack={onBack}
      onSent={() => router.dismissTo({ pathname: '/wanted/[requestId]', params: { requestId } })}
    />
  );
}
