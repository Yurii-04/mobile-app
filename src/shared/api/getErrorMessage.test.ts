import { AxiosError, AxiosHeaders } from 'axios';

import { getErrorMessage } from './getErrorMessage';

describe('getErrorMessage', () => {
  test('немає відповіді від сервера: проблема зі зв\'язком', () => {
    const error = new AxiosError('Network Error', 'ERR_NETWORK');
    expect(getErrorMessage(error)).toBe("немає зв'язку з сервером");
  });

  test('сервер відповів помилкою: показуємо код', () => {
    const error = new AxiosError('Not Found', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 404,
      statusText: 'Not Found',
      data: {},
      headers: {},
      config: { headers: new AxiosHeaders() },
    });
    expect(getErrorMessage(error)).toBe('сервер відповів помилкою 404');
  });

  test('звичайна помилка: її текст', () => {
    expect(getErrorMessage(new Error('щось зламалось'))).toBe('щось зламалось');
  });

  test('невідомо що: загальний текст', () => {
    expect(getErrorMessage('oops')).toBe('невідома помилка');
  });
});
