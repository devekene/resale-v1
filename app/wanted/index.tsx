import { useRouter } from 'expo-router';
import { useAppServices } from '@/bootstrap/AppServices';
import { WantedScreen } from '@/features/marketplace/WantedScreen';

export default function WantedRoute() {
  const router = useRouter();
  const services = useAppServices();

  return (
    <WantedScreen
      wanted={services.wanted}
      catalog={services.catalog}
      revision={services.marketRevision}
      blockedPersonIds={services.blockedPersonIds}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/explore'))}
      onPost={() => router.push('/wanted/new')}
      onActivity={() => router.push('/my-activity')}
      onOpen={(id) => router.push({ pathname: '/wanted/[requestId]', params: { requestId: id } })}
    />
  );
}
