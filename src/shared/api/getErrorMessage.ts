import axios from 'axios';

// Перетворює помилку запиту на зрозумілий текст для користувача
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "немає зв'язку з сервером";
    return `сервер відповів помилкою ${error.response.status}`;
  }
  return error instanceof Error ? error.message : 'невідома помилка';
}
