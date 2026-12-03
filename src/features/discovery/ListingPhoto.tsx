import { useEffect, useRef, useState, type Ref } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
  type HostInstance,
  type ImageSourcePropType,
} from 'react-native';
import type { ListingPhoto as Photo } from '@/services/contracts/listings';
import { useMotion } from '@/ui/motion';
import { useTheme } from '@/ui/theme';
import { radii, spacing, typography } from '@/ui/tokens';
import type { PhotoOrigin } from './PhotoOrigins';

// Local synthetic fixture media. The service returns an asset key so it stays platform-independent.
const sources = new Map<string, ImageSourcePropType>([
  ['camera', require('./assets/camera.jpg')],
  ['lamp', require('./assets/lamp.jpg')],
  ['headphones', require('./assets/headphones.jpg')],
  ['stool', require('./assets/stool.jpg')],
  ['ceramics', require('./assets/ceramics.jpg')],
]);

export function ListingPhoto({
  photo,
  frameRef,
  origin,
  presentation = 'card',
}: {
  photo: Photo | undefined;
  frameRef?: Ref<HostInstance>;
  origin?: PhotoOrigin | undefined;
  presentation?: 'card' | 'detail';
}) {
  const { colors } = useTheme();
  const { reduceMotion, duration } = useMotion();
  const container = useRef<HostInstance>(null);
  const source = photo && sources.get(photo.assetKey);
  const [loaded, setLoaded] = useState(false);
  const [laidOut, setLaidOut] = useState(false);
  const [failed, setFailed] = useState(false);
  const [bridging, setBridging] = useState(Boolean(origin));
  const [playing, setPlaying] = useState(false);
  const [x] = useState(() => new Animated.Value(0));
  const [y] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));
  const animation = useRef<Animated.CompositeAnimation | undefined>(undefined);
  const bridge = bridging && !reduceMotion && Boolean(source) && !failed;

  useEffect(() => {
    if (!bridge || !origin || !laidOut || !loaded) return;
    let active = true;
    // A missing or delayed native measurement gets the same static destination.
    const fallback = setTimeout(() => {
      active = false;
      setBridging(false);
    }, 80);

    container.current?.measureInWindow((left, top, width, height) => {
      if (!active) return;
      clearTimeout(fallback);
      if (width <= 0 || height <= 0 || Date.now() - origin.capturedAt >= 450) {
        setBridging(false);
        return;
      }
      const frame = origin.frame;
      x.setValue(frame.x + frame.width / 2 - (left + width / 2));
      y.setValue(frame.y + frame.height / 2 - (top + height / 2));
      scale.setValue(frame.width / width);
      const spec = {
        duration: duration.transition,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      };
      const transition = Animated.parallel([
        Animated.timing(x, { ...spec, toValue: 0 }),
        Animated.timing(y, { ...spec, toValue: 0 }),
        Animated.timing(scale, { ...spec, toValue: 1 }),
      ]);
      animation.current = transition;
      setPlaying(true);
      transition.start(({ finished }) => {
        if (active && finished) setBridging(false);
      });
    });

    return () => {
      active = false;
      clearTimeout(fallback);
      animation.current?.stop();
    };
  }, [bridge, duration.transition, laidOut, loaded, origin, scale, x, y]);

  useEffect(() => {
    if (!bridging || (loaded && !reduceMotion && !failed)) return;
    const timeout = setTimeout(() => setBridging(false), reduceMotion || failed ? 0 : 180);
    return () => clearTimeout(timeout);
  }, [bridging, failed, loaded, reduceMotion]);

  const showFallback = !source || failed;
  const detail = presentation === 'detail';
  return (
    <View
      ref={frameRef ?? container}
      collapsable={false}
      onLayout={origin ? () => setLaidOut(true) : undefined}
      style={[styles.frame, detail && styles.detailFrame, bridge && styles.raisedFrame]}
    >
      {showFallback ? (
        <View style={[styles.placeholder, { backgroundColor: colors.pressed }]}>
          <Text style={[typography.metadata, { color: colors.muted }]}>No photo available</Text>
        </View>
      ) : (
        <Animated.View
          style={[
            styles.media,
            { backgroundColor: colors.pressed },
            bridge && {
              opacity: playing ? 1 : 0,
              transform: [{ translateX: x }, { translateY: y }, { scale }],
            },
          ]}
        >
          <Image
            accessible={detail}
            accessibilityLabel={detail ? photo?.description : undefined}
            fadeDuration={0}
            onError={() => setFailed(true)}
            onLoad={origin ? () => setLoaded(true) : undefined}
            resizeMode="cover"
            source={source}
            style={styles.image}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 1.55 },
  detailFrame: { width: 'auto', marginHorizontal: -spacing.sm },
  raisedFrame: { zIndex: 1 },
  media: {
    ...StyleSheet.absoluteFill,
    borderRadius: radii.card,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  placeholder: {
    ...StyleSheet.absoluteFill,
    borderRadius: radii.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
