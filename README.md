# my-app

Навчальний мобільний застосунок на React Native (Expo) для курсу «Програмування мобільних додатків». Усі 6 лабораторних робіт зроблені в цьому одному проєкті: кожна наступна лабораторна додає до нього нові можливості.

Автор: Шпак Ю. Р., група КН-42. Викладач: Файтас О. І.

## Що вміє застосунок

- **Вхід за іменем.** Чернетка імені і список останніх входів зберігаються між запусками.
- **Головний екран з каталогом товарів.** Дані йдуть з DummyJSON. Є пошук із затримкою (debounce), нескінченна прокрутка, pull-to-refresh і робота з кешем без інтернету.
- **Нотатки в SQLite.** Окремі для кожного користувача. Нотатку можна змінити, а видалити свайпом вліво, з анімацією появи і зникнення.
- **Налаштування.** Тема (світла, темна, системна) і розмір шрифту зберігаються через Zustand + AsyncStorage.
- **Локальні сповіщення і фонова перевірка каталогу.** Застосунок повідомляє, коли в каталозі змінюється кількість товарів.
- **Захищені дані за Face ID / Touch ID.** Вміст з'являється тільки після біометрії і знову ховається, коли застосунок іде у фон. Токен лежить у SecureStore.

## Стек

| Що | Чим |
| --- | --- |
| Платформа | Expo SDK 58, React Native 0.88, React 19, TypeScript |
| Навігація | React Navigation 7 (native-stack) |
| Клієнтський стан | Zustand з `persist` на AsyncStorage |
| Серверний стан | TanStack Query 5 + axios |
| Локальна база | expo-sqlite |
| Безпека | expo-secure-store, expo-local-authentication |
| Сповіщення і фон | expo-notifications, expo-background-task, expo-task-manager |
| Анімації і жести | react-native-reanimated 4, react-native-gesture-handler 3 |
| Тести | Jest 30 (`jest-expo`), React Native Testing Library 14 |

## Як запустити

Потрібні Node.js 20+, Xcode з iOS-симулятором і застосунок Expo Go на симуляторі або телефоні.

```bash
npm install
npx expo start
```

Після старту натисніть `i`, щоб відкрити застосунок в iOS-симуляторі, або відскануйте QR-код в Expo Go.

Деякі речі (Face ID, фонові задачі) повноцінно працюють тільки в окремій збірці:

```bash
npx expo run:ios
```

Адресу API можна змінити через змінну `EXPO_PUBLIC_API_URL`. За замовчуванням це `https://dummyjson.com`.

## Скрипти

| Команда | Що робить |
| --- | --- |
| `npm start` | запускає Metro (Expo) |
| `npm run ios` | збирає і запускає нативну iOS-збірку |
| `npm test` | запускає всі тести Jest |
| `npm test -- --watch` | тести в режимі спостереження |
| `npm run typecheck` | перевірка типів TypeScript |

## Структура проєкту

Код організований за Feature-Sliced Design, трохи адаптованим під React Native. Усе лежить у `src/`, імпорти йдуть через аліас `@/`.

```
src/
  app/        запуск, провайдери, навігація, міграції SQLite
  screens/    екрани: login, home, notes, settings, secure-data
  widgets/    item-list (каталог з пошуком і пагінацією)
  features/   auth, settings, notifications, catalog-updates, biometric-lock
  entities/   user (Zustand), note (SQLite), item (TanStack Query)
  shared/     ui, config, api, navigation, lib (storage, theme, biometrics...)
```

Шар може імпортувати тільки з шарів нижче: `app → screens → widgets → features → entities → shared`. Кожен модуль віддає назовні тільки те, що є в його `index.ts`. Детальні правила для коду (і для ШІ-асистента) описані в [Rules.md](Rules.md).

## Тести

```bash
npm test
```

Зараз у проєкті 9 тестових файлів і 40 тестів. Вони лежать поруч з кодом, який перевіряють:

| Файл | Що перевіряє |
| --- | --- |
| `entities/item/api/itemApi.test.ts` | запити до каталогу, перетворення DTO, пагінацію |
| `shared/api/getErrorMessage.test.ts` | тексти помилок мережі |
| `features/catalog-updates/model/checkCatalogUpdates.test.ts` | логіку фонової перевірки каталогу (з моком AsyncStorage) |
| `shared/lib/biometrics/authenticate.test.ts` | обробку відповідей біометрії |
| `screens/login/ui/LoginScreen.test.tsx` | введення імені, кнопку входу, чернетку в AsyncStorage |
| `screens/notes/ui/NotesScreen.test.tsx` | додавання і видалення нотаток, відсутність зайвих рендерів |
| `entities/note/ui/NoteItem.test.tsx` | рядок нотатки і його `memo` |
| `shared/ui/SwipeToDelete.test.tsx` | свайп-видалення і дію доступності |
| `features/biometric-lock/ui/BiometricGate.test.tsx` | блокування екрана до успішної біометрії |

Загальні моки (AsyncStorage, Gesture Handler, Reanimated) підключаються один раз у `jest.setup.ts`.

## Лабораторні роботи

| № | Тема | Що додано в проєкт |
| --- | --- | --- |
| 1 | Знайомство з React Native (Expo) та базовий UI | проєкт на Expo, структура FSD, екран входу, Rules.md |
| 2 | Type-Safe React Navigation | React Navigation, типізовані маршрути, головний екран |
| 3 | Локальні сховища і State Management (Zustand) | Zustand + AsyncStorage, SecureStore, нотатки в SQLite, налаштування і тема |
| 4 | Мережа, списки, Server State (TanStack Query), Offline-First | каталог з DummyJSON, TanStack Query, пошук, пагінація, офлайн-кеш |
| 5 | Фонова робота та сповіщення (Expo Notifications) | сповіщення, фонова перевірка каталогу, Face ID / Touch ID |
| 6 | AI інструменти та тестування (Jest) | Jest і RNTL, тести, свайп-видалення з анімаціями, оптимізація рендерів |

Звіти до лабораторних лежать поруч з проєктом, у папках `lab1` ... `lab6`.
