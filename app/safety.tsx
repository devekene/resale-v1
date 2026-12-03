import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { isMarketplaceId } from '@/domain/marketplace';
import { MarketplaceSignIn, MarketplaceUnavailable } from '@/features/marketplace/sessionAccess';
import { SafetyScreen } from '@/features/trust/SafetyScreen';

export default function SafetyRoute() {
  const { action, kind, targetId } = useLocalSearchParams<{
    action?: string;
    kind?: string;
    targetId?: string;
  }>();
  const router = useRouter();
  const services = useAppServices();
  const onBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/explore');
  };

  if (
    (action !== 'report' && action !== 'block') ||
    (kind !== 'listing' && kind !== 'request' && kind !== 'offer') ||
    !isMarketplaceId(targetId)
  )
    return (
      <MarketplaceUnavailable onBack={onBack}>Safety action unavailable</MarketplaceUnavailable>
    );

  if (!services.viewer) return <MarketplaceSignIn session={services} onBack={onBack} />;

  return (
    <SafetyScreen
      key={`${services.viewer.id}/${action}/${kind}/${targetId}`}
      action={action}
      target={{ kind, id: targetId }}
      trust={services.trust}
      privacyRevision={services.privacyRevision}
      onBack={onBack}
    />
  );
}
