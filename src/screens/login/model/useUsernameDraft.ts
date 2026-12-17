import { useCallback, useEffect, useState } from 'react';

import { loadString, saveString } from '@/shared/lib/storage';

const DRAFT_KEY = '@login/username_draft';

export function useUsernameDraft() {
  const [username, setUsernameState] = useState('');

  useEffect(() => {
    let active = true;

    loadString(DRAFT_KEY).then((saved) => {
      if (active && saved) {
        // Якщо користувач уже щось ввів, поки йшло читання, його текст не перезаписуємо
        setUsernameState((current) => current || saved);
        console.log(`[storage] відновлено чернетку імені: "${saved}"`);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const setUsername = useCallback((value: string) => {
    setUsernameState(value);
    void saveString(DRAFT_KEY, value);
  }, []);

  return { username, setUsername };
}
