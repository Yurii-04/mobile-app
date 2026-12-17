import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export function useScreenFocusLog(screenName: string) {
  useFocusEffect(
    useCallback(() => {
      console.log(`[focus] ${screenName}: екран у фокусі`);

      return () => {
        console.log(`[focus] ${screenName}: екран втратив фокус`);
      };
    }, [screenName]),
  );
}
