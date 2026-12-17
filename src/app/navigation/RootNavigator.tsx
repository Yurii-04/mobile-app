import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HomeScreen } from '@/screens/home';
import { LoginScreen } from '@/screens/login';
import { NotesScreen } from '@/screens/notes';
import { SecureDataScreen } from '@/screens/secure-data';
import { SettingsScreen } from '@/screens/settings';
import { useTheme } from '@/shared/lib/theme';
import type { RootStackParamList } from '@/shared/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Авторизація' }} />
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Головна' }} />
      <Stack.Screen name="Notes" component={NotesScreen} options={{ title: 'Нотатки' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Налаштування' }} />
      <Stack.Screen
        name="SecureData"
        component={SecureDataScreen}
        options={{ title: 'Особисті дані' }}
      />
    </Stack.Navigator>
  );
}
