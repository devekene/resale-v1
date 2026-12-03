import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type PhotoFrame = Readonly<{ x: number; y: number; width: number; height: number }>;
export type PhotoOrigin = Readonly<{ id: string; frame: PhotoFrame; capturedAt: number }>;

type PhotoOrigins = {
  origin: PhotoOrigin | undefined;
  capture: (id: string, frame: PhotoFrame | undefined) => void;
};

const PhotoOriginsContext = createContext<PhotoOrigins>({ origin: undefined, capture() {} });

export function PhotoOriginsProvider({ children }: { children: ReactNode }) {
  const [origin, setOrigin] = useState<PhotoOrigin>();
  const capture = useCallback((id: string, frame: PhotoFrame | undefined) => {
    setOrigin(frame && { id, frame, capturedAt: Date.now() });
  }, []);
  const value = useMemo(() => ({ origin, capture }), [capture, origin]);

  return <PhotoOriginsContext.Provider value={value}>{children}</PhotoOriginsContext.Provider>;
}

export function usePhotoOrigins() {
  return useContext(PhotoOriginsContext);
}
