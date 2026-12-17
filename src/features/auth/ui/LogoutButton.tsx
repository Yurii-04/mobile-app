import { useUserStore } from '@/entities/user';
import { useAppNavigation } from '@/shared/navigation';
import { PrimaryButton } from '@/shared/ui';

export function LogoutButton() {
  const logout = useUserStore((state) => state.logout);
  const navigation = useAppNavigation();

  const handleLogout = async () => {
    await logout();
    // Очищаємо стек, щоб кнопкою «назад» не можна було повернутися в акаунт
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return <PrimaryButton title="Вийти" variant="danger" onPress={handleLogout} />;
}
