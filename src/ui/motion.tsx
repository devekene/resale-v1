import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';

const fullMotion = { reduceMotion: false, duration: { quick: 120, transition: 250 } } as const;
const reducedMotion = { reduceMotion: true, duration: { quick: 0, transition: 0 } } as const;
const MotionContext = createContext<typeof fullMotion | typeof reducedMotion>(reducedMotion);

export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    let active = true;
    let receivedChange = false;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      receivedChange = true;
      if (active) setReduceMotion(enabled);
    });

    AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => {
        if (active && !receivedChange) setReduceMotion(enabled);
      },
      () => {
        // Motion stays reduced if the native preference is unavailable.
      },
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return (
    <MotionContext.Provider value={reduceMotion ? reducedMotion : fullMotion}>
      {children}
    </MotionContext.Provider>
  );
}

export function useMotion() {
  return useContext(MotionContext);
}
