import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { AccessibilityInfo, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { HostInstance } from 'react-native';
import { useMotion } from '@/ui/motion';
import { Button, Heading, ScreenState } from '@/ui/primitives';
import { useTheme } from '@/ui/theme';
import { layout, radii, spacing } from '@/ui/tokens';
import type { DemoControls } from '@/services/contracts/demo';

export function DemoDialog({
  title,
  onClose,
  returnFocus,
  children,
}: {
  title: string | undefined;
  onClose: () => void;
  returnFocus: RefObject<HostInstance | null>;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const { reduceMotion, duration } = useMotion();
  const heading = useRef<HostInstance>(null);
  const visible = Boolean(title);
  const wasVisible = useRef(false);
  const shown = useRef(false);

  function focusHeading() {
    if (heading.current) AccessibilityInfo.sendAccessibilityEvent(heading.current, 'focus');
  }

  useEffect(() => {
    if (visible) {
      wasVisible.current = true;
      if (shown.current) focusHeading();
      return;
    }

    shown.current = false;
    if (!wasVisible.current || Platform.OS === 'ios') return;
    wasVisible.current = false;
    const timer = setTimeout(() => {
      if (returnFocus.current)
        AccessibilityInfo.sendAccessibilityEvent(returnFocus.current, 'focus');
    }, duration.transition);
    return () => clearTimeout(timer);
  }, [duration.transition, returnFocus, title, visible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={onClose}
      onShow={() => {
        shown.current = true;
        focusHeading();
      }}
      onDismiss={() => {
        wasVisible.current = false;
        if (returnFocus.current)
          AccessibilityInfo.sendAccessibilityEvent(returnFocus.current, 'focus');
      }}
    >
      <View accessibilityViewIsModal style={[styles.overlay, { backgroundColor: colors.scrim }]}>
        <ScrollView
          bounces={false}
          style={[styles.sheet, { backgroundColor: colors.raisedSurface }]}
          contentContainerStyle={styles.sheetContent}
        >
          <Heading section headingRef={heading}>
            {title}
          </Heading>
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}

export function DemoPersonaChoices({
  session,
  onSignIn,
}: {
  session: Pick<DemoControls, 'personas' | 'signInAs'>;
  onSignIn?: (viewerId: string) => void;
}) {
  return (
    <>
      <ScreenState>Choose a simulated account.</ScreenState>
      <View style={styles.choices}>
        {session.personas.map(({ id, alias }) => (
          <Button
            key={id}
            onPress={() => {
              const result = session.signInAs(id);
              if (result.ok) onSignIn?.(result.data.id);
            }}
          >
            {alias}
          </Button>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: layout.screenGutter,
    paddingVertical: spacing.xxl,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    flexGrow: 0,
    borderRadius: radii.card,
  },
  sheetContent: { padding: spacing.lg, gap: spacing.md },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
