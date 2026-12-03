import { useNavigationContainerRef, useRootNavigationState } from 'expo-router';
import { useLayoutEffect, useRef } from 'react';
import { useAppServices } from './AppServices';

const browseRoutes = new Set(['explore', 'wanted/index', 'create']);

export function AccountHistory() {
  const navigation = useNavigationContainerRef();
  const state = useRootNavigationState();
  const { historyRevision, resetRevision, viewer } = useAppServices();
  const applied = useRef({ historyRevision, resetRevision });

  useLayoutEffect(() => {
    const stack = state?.routes.find(({ name }) => name === '__root')?.state;
    if (!navigation.isReady() || !stack || stack.stale !== false) return;
    const previous = applied.current;
    if (previous.historyRevision === historyRevision && previous.resetRevision === resetRevision)
      return;
    applied.current = { historyRevision, resetRevision };

    if (previous.resetRevision !== resetRevision) {
      navigation.dispatch({
        type: 'RESET',
        target: stack.key,
        payload: {
          ...stack,
          index: 0,
          routes: [{ name: 'explore', key: `explore-demo-${resetRevision}` }],
        },
      });
      return;
    }

    const active = stack.routes[stack.index];
    const canKeepActive = active?.name === 'internal' || (active?.name === 'my-activity' && viewer);
    const allowedBrowse =
      !viewer && active?.name === 'my-activity' ? new Set(['explore']) : browseRoutes;
    const routes = stack.routes.filter(
      (route, index) =>
        index <= stack.index &&
        (allowedBrowse.has(route.name) || (route === active && canKeepActive)),
    );
    if (!routes.some(({ name }) => name === 'explore'))
      routes.unshift({ name: 'explore', key: `explore-account-${historyRevision}` });
    if (routes.length !== stack.routes.length || routes.at(-1)?.key !== active?.key) {
      navigation.dispatch({
        type: 'RESET',
        target: stack.key,
        payload: { ...stack, index: routes.length - 1, routes },
      });
    }
  }, [historyRevision, navigation, resetRevision, state, viewer]);

  return null;
}
