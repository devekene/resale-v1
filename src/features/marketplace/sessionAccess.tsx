import type { ReactNode } from 'react';
import { DemoPersonaChoices } from '@/features/shared/DemoDialog';
import type { DemoControls } from '@/services/contracts/demo';
import { Button, Heading, Screen } from '@/ui/primitives';

export type DemoAccess = Pick<DemoControls, 'viewer' | 'signInAs' | 'personas' | 'signOut'>;

export function MarketplaceSignIn({
  session,
  onBack,
}: {
  session: DemoAccess;
  onBack: () => void;
}) {
  return (
    <Screen>
      <Button onPress={onBack}>Back</Button>
      <Heading>Demo sign-in</Heading>
      <DemoPersonaChoices session={session} />
    </Screen>
  );
}

export function MarketplaceUnavailable({
  children,
  onBack,
}: {
  children: ReactNode;
  onBack: () => void;
}) {
  return (
    <Screen>
      <Button onPress={onBack}>Back</Button>
      <Heading section>{children}</Heading>
    </Screen>
  );
}
