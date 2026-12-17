import AsyncStorage from '@react-native-async-storage/async-storage';
import type { InitialState, NavigationState } from '@react-navigation/native';

import { loadJson, saveJson } from '@/shared/lib/storage';

const NAVIGATION_STATE_KEY = '@navigation/state_v1';

export const loadNavigationState = () => loadJson<InitialState>(NAVIGATION_STATE_KEY);

export const saveNavigationState = (state: NavigationState | undefined) => {
  if (state) void saveJson(NAVIGATION_STATE_KEY, state);
};

export const clearNavigationState = () => AsyncStorage.removeItem(NAVIGATION_STATE_KEY);
