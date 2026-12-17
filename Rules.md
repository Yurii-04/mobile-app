# Rules для ШІ-асистента

1. Завжди використовуй React Native (Expo).
2. Використовуй TypeScript.
3. Використовуй функціональні компоненти (Functional Components) та Hooks.
4. Завжди пиши тести для компонентів використовуючи React Native Testing Library.

## Про проєкт

- Це один проєкт на всі 6 лабораторних з курсу «Програмування мобільних додатків».
- Для навігації використовуємо React Navigation (`@react-navigation/native-stack`) з типізацією `RootStackParamList`, Expo Router не використовуємо.
- Нові пакети ставимо через `npx expo install <package>`, щоб версії підходили під SDK.
- Є темна і світла тема. Кольори беремо тільки з теми через `useTheme()` або `makeStyles()` з `@/shared/lib/theme`, відступи і шрифти з `@/shared/config`. Кольори прямо в компонентах не пишемо.
- Глобальний стан тримаємо в Zustand. Якщо стан треба пам'ятати між запусками, підключаємо `persist` з AsyncStorage.
- В AsyncStorage кладемо тільки несекретні дані (налаштування, історію, чернетки). Токени і паролі зберігаємо тільки в SecureStore через `@/shared/lib/storage`.
- Дані з сервера тримаємо в TanStack Query, а не в Zustand. Zustand тільки для клієнтського стану (налаштування, сесія).
- Запити до API робимо через `httpClient` з `@/shared/api`. Адреса API береться з `EXPO_PUBLIC_API_URL`, за замовчуванням `https://dummyjson.com`.
- Сповіщення показуємо тільки через `@/shared/lib/notifications`. Перед показом перевіряємо дозвіл, а відмову користувача обробляємо: пояснюємо, що втрачається, і даємо кнопку в Параметри.
- Фонові задачі оголошуємо через `TaskManager.defineTask` на верхньому рівні модуля, а не в компоненті.
- Екрани з чутливими даними загортаємо в `BiometricGate`. Вміст рендериться тільки після біометрії і знову закривається, коли застосунок іде у фон.
- Нативні дозволи (Face ID, фонові режими) задаємо плагінами в `app.json`. Папка `ios/` генерується з нього командою `npx expo run:ios`, руками її не правимо.
- Схема таблиць SQLite лежить у сутності (`entities/<name>/api`), а міграції в `app/db`.
- Анімації робимо на `react-native-reanimated` (на UI-потоці), жести на `react-native-gesture-handler`. Весь застосунок загорнутий у `GestureHandlerRootView` в `app/App.tsx`.
- Для видалення рядка свайпом є готовий `SwipeToDelete` з `@/shared/ui`. Свайп дублюємо дією доступності, щоб видалити можна було і через VoiceOver.
- Перед здачею перевіряємо типи і тести: `npm run typecheck` і `npm test`.

## Тестування (ЛР6)

- Тести пишемо на Jest (пресет `jest-expo`) і React Native Testing Library. Запуск: `npm test`.
- Кожен новий компонент або екран отримує свій `*.test.tsx` поруч з файлом. Тестуємо те, що бачить і робить користувач: шукаємо елементи за текстом, placeholder, роллю або підписом (`getByText`, `getByPlaceholderText`, `getByRole`), а не за внутрішньою будовою.
- У RNTL 14 `render`, `fireEvent` і `rerender` асинхронні, тому завжди пишемо `await`.
- Для перевірок беремо вбудовані матчери RNTL: `toBeOnTheScreen`, `toHaveDisplayValue`, `toBeDisabled`.
- Бізнес-логіку (API, стори, утиліти) тестуємо окремими unit-тестами в `*.test.ts`. HTTP-запити не ходять в мережу: мокаємо `httpClient` через `jest.mock('@/shared/api')`.
- Загальні моки лежать у `jest.setup.ts`: AsyncStorage (офіційний мок у пам'яті), Gesture Handler і Reanimated. В окремих тестах їх не повторюємо.
- Нативні модулі, яких немає в Jest (SQLite, біометрія, сповіщення), мокаємо на рівні нашої обгортки (`@/shared/lib/...` або хука сутності), а не самої бібліотеки.
- Між тестами чистимо стан: `jest.clearAllMocks()`, `AsyncStorage.clear()`, скидаємо Zustand через `setState`.
- Snapshot-тести не пишемо: вони ламаються від будь-якої зміни стилю і нічого не кажуть про поведінку.

## Продуктивність

- Перевіряємо зайві рендери через React DevTools Profiler (React Native DevTools, вкладка Profiler, увімкнено «Record why each component rendered»).
- Обробники, які передаємо в рядки списку, загортаємо в `useCallback`, а `keyExtractor` і об'єкти анімацій виносимо за межі компонента.
- Рядки списків загортаємо в `memo`. Якщо дані приходять новими об'єктами (SQLite, сервер), пишемо свою функцію порівняння по полях.
- У `FlatList` ставимо `strictMode`. Без нього RN 0.88 на кожен рендер списку створює нову обгортку `renderItem` і перемальовує всі клітинки, навіть якщо рядки в `memo`.
- Для оптимізацій пишемо регресійний тест, який рахує рендери (див. `NotesScreen.test.tsx`).

## Структура: Feature-Sliced Design (під React Native)

Весь код лежить у `src/`, імпортуємо через аліас `@/` (`@/shared/ui`, `@/screens/login`).

| Шар | Що там лежить | Приклади |
| --- | --- | --- |
| `app/` | Запуск застосунку, провайдери, навігація | `App.tsx`, `navigation/` (ЛР2), `QueryClientProvider` (ЛР4), сповіщення (ЛР5), `GestureHandlerRootView` (ЛР6) |
| `screens/` | Екрани (у звичайному FSD це `pages`) | `login`, `home`, `secure-data` |
| `widgets/` | Великі блоки екрана | `item-list`: список товарів з пошуком і пагінацією (ЛР4) |
| `features/` | Дії користувача | вихід, налаштування (ЛР3), `notifications`, `catalog-updates`, `biometric-lock` (ЛР5) |
| `entities/` | Сутності з даними, стором і API | `user` (Zustand), `note` (SQLite), `item` (TanStack Query) |
| `shared/` | Загальний код без бізнес-логіки | `ui/` (разом зі `SwipeToDelete`, ЛР6), `config/`, `lib/storage`, `lib/notifications`, `lib/biometrics`, `api/` |

Правила:

1. Шар може імпортувати тільки з шарів нижче: `app → screens → widgets → features → entities → shared`.
2. Модулі одного шару не імпортують один одного (`features/a` не бачить `features/b`).
3. У кожного модуля є `index.ts`, ззовні імпортуємо тільки через нього.
4. Всередині модуля код ділимо на папки: `ui/`, `model/` (стор, стан), `api/`, `lib/`, `config/`.
5. Новий шар або модуль створюємо тоді, коли в ньому з'являється код. Порожніх папок «на потім» не робимо.
6. Тести кладемо поруч з файлом: `LoginScreen.test.tsx` біля `LoginScreen.tsx`.
7. Типи маршрутів (`RootStackParamList`, пропси екранів) і хук `useAppNavigation` лежать у `shared/navigation`, бо екрани не можуть імпортувати з `app`. Сам навігатор і збереження стану навігації лежать у `app/navigation`.
8. Для переходів поза екраном (у вкладених компонентах) використовуємо `useAppNavigation()`, а не голий `useNavigation()`.
