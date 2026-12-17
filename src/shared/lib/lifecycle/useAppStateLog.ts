import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

export function useAppStateLog() {
  const appState = useRef<string | null | undefined>(AppState.currentState);

  useEffect(() => {
    console.log(`[AppState] стан при запуску: ${appState.current}`);

    const subscription = AppState.addEventListener('change', (nextState) => {
      console.log(`[AppState] ${appState.current} -> ${nextState}`);
      appState.current = nextState;
    });

    return () => subscription.remove();
  }, []);
}
