import { useRouter } from 'expo-router';
import { CreateScreen } from '@/features/marketplace/MarketplaceEntryScreens';

export default function CreateRoute() {
  const router = useRouter();
  return (
    <CreateScreen
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/explore'))}
      onListing={() => router.push('/listings/new')}
      onRequest={() => router.push('/wanted/new')}
      onActivity={() => router.push('/my-activity')}
    />
  );
}
