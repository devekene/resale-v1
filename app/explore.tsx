import { useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { ExploreScreen } from '@/features/discovery/ExploreScreen';
import { usePhotoOrigins } from '@/features/discovery/PhotoOrigins';

export default function ExploreRoute() {
  const services = useAppServices();
  const router = useRouter();
  const origins = usePhotoOrigins();
  const demoProps = __DEV__ ? { onOpenDemo: () => router.push('/internal') } : {};

  return (
    <ExploreScreen
      catalog={services.catalog}
      listings={services.listings}
      marketRevision={services.marketRevision}
      session={services}
      onOpenListing={(id, origin) => {
        origins.capture(id, origin);
        router.push({ pathname: '/listings/[listingId]', params: { listingId: id } });
      }}
      onOpenSaved={() => router.push('/saved')}
      onOpenWanted={() => router.push('/wanted')}
      onOpenCreate={() => router.push('/create')}
      onSignOut={services.signOut}
      {...demoProps}
    />
  );
}
