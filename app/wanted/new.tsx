import { useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { MarketplaceDraft } from '@/features/marketplace/MarketplaceDraft';
import { MarketplaceSignIn } from '@/features/marketplace/sessionAccess';

export default function NewRequestRoute() {
  const router = useRouter();
  const services = useAppServices();
  const onBack = () => (router.canGoBack() ? router.back() : router.replace('/wanted'));

  if (!services.viewer) return <MarketplaceSignIn session={services} onBack={onBack} />;

  return (
    <MarketplaceDraft
      key={services.viewer.id}
      draft={{ kind: 'request', service: services.wanted }}
      catalog={services.catalog}
      onBack={onBack}
      onView={({ id }) =>
        router.replace({ pathname: '/wanted/[requestId]', params: { requestId: id } })
      }
    />
  );
}
