import { useNavigation, type NavigationProp } from '@react-navigation/native';

import type { RootStackParamList } from './types';

export function useAppNavigation() {
  return useNavigation<NavigationProp<RootStackParamList>>();
}
