import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  Home: { username: string };
  Notes: undefined;
  Settings: undefined;
  SecureData: undefined;
};

export type LoginScreenProps = NativeStackScreenProps<RootStackParamList, 'Login'>;
export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type NotesScreenProps = NativeStackScreenProps<RootStackParamList, 'Notes'>;
export type SettingsScreenProps = NativeStackScreenProps<RootStackParamList, 'Settings'>;
export type SecureDataScreenProps = NativeStackScreenProps<RootStackParamList, 'SecureData'>;
