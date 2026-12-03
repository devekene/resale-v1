import { useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { MyActivityScreen } from '@/features/marketplace/MarketplaceEntryScreens';

export default function MyActivityRoute() {
  const router = useRouter();
  const services = useAppServices();
  return (
    <MyActivityScreen
      session={services}
      wanted={services.wanted}
      offers={services.offers}
      listings={services.listings}
      revision={services.marketRevision}
      privacyRevision={services.privacyRevision}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/explore'))}
      onListing={(id) =>
        router.push({ pathname: '/listings/[listingId]', params: { listingId: id } })
      }
      onRequest={(id) =>
        router.push({ pathname: '/wanted/[requestId]', params: { requestId: id } })
      }
      onSignOut={services.signOut}
    />
  );
}
