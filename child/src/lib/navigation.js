/**
 * Navigation helpers for the child area.
 *
 * Each tab (Stories, Feel funny, Videos) has its own stack of screens.
 * When a flow finishes, close that tab's stack first, so the tab starts from
 * its first screen next time (e.g. Stories opens "Tell Rafeeq", not an old story).
 *
 * Note: useNavigation() is the screen's OWN stack (inside its tab), while
 * router.canDismiss() looks at the top-level stack, so it can't be used here.
 */
import { useNavigation, useRouter } from 'expo-router';
import { useCallback } from 'react';

export function useGoHome() {
  const router = useRouter();
  const navigation = useNavigation();
  return useCallback(() => {
    if (navigation.canGoBack()) navigation.popToTop();
    router.navigate('/child');
  }, [router, navigation]);
}

/** Go back to the first screen of the current tab (e.g. from a story to "Tell Rafeeq"). */
export function useBackToTabStart(fallbackHref) {
  const router = useRouter();
  const navigation = useNavigation();
  return useCallback(() => {
    if (navigation.canGoBack()) navigation.popToTop();
    else router.replace(fallbackHref);
  }, [router, navigation, fallbackHref]);
}
