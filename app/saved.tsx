import { useCanGoBack, useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { usePhotoOrigins } from '@/features/discovery/PhotoOrigins';
import { SavedScreen } from '@/features/discovery/SavedScreen';

export default function SavedRoute() {
  const services = useAppServices();
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const origins = usePhotoOrigins();

  return (
    <SavedScreen
      session={services}
      onBack={() => (canGoBack ? router.back() : router.replace('/explore'))}
      onOpenListing={(id) => {
        origins.capture(id, undefined);
        router.push({ pathname: '/listings/[listingId]', params: { listingId: id } });
      }}
    />
  );
}
