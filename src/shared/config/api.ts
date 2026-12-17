// Адресу API можна підмінити змінною середовища EXPO_PUBLIC_API_URL
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://dummyjson.com';

// Скільки записів підвантажуємо за один запит
export const PAGE_SIZE = 10;
