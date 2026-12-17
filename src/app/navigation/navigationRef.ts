import { createNavigationContainerRef } from '@react-navigation/native';

import type { RootStackParamList } from '@/shared/navigation';

// Потрібен, щоб переходити на екран не з компонента, а, наприклад, з обробника сповіщення
export const navigationRef = createNavigationContainerRef<RootStackParamList>();
