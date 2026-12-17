// Спільні моки для всіх тестів. Jest підключає цей файл до запуску кожного тестового файлу.

// AsyncStorage: в Jest немає нативного модуля, тому підставляємо мок з самої бібліотеки.
// Він зберігає дані в звичайному об'єкті в пам'яті, і кожен метод це jest.fn(),
// тому в тестах можна і покласти дані заздалегідь, і перевірити, що саме записали.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Gesture Handler: замість нативних жестів прості View (потрібно для свайпу нотаток)
require('react-native-gesture-handler/jestSetup');
// Gesture Handler при імпорті під'єднується до UI-потоку Worklets, якого в Jest немає
jest.mock('react-native-gesture-handler/src/handlers/gestures/installUIRuntimeBindings', () => ({
  installUIRuntimeBindings: jest.fn(),
}));
jest.mock('react-native-gesture-handler/lib/module/handlers/gestures/installUIRuntimeBindings', () => ({
  installUIRuntimeBindings: jest.fn(),
}));

// Reanimated: анімації в тестах відпрацьовують одразу, без нативного потоку UI
require('react-native-reanimated').setUpTests();

// Логи застосунку ([api], [db], [biometrics]...) у виводі тестів тільки заважають
jest.spyOn(console, 'log').mockImplementation(() => {});
