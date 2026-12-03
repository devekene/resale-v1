import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useAppServices } from '@/bootstrap/AppServices';
import { DemoScreen } from '@/features/demo/DemoScreen';

export default function InternalRoute() {
  const router = useRouter();
  const demo = useAppServices();
  const [testRecovery, setTestRecovery] = useState(false);

  if (testRecovery) throw new Error('Simulated screen failure');

  return (
    <DemoScreen
      demo={demo}
      onClose={() => (router.canGoBack() ? router.back() : router.replace('/explore'))}
      onTestRecovery={() => setTestRecovery(true)}
    />
  );
}
