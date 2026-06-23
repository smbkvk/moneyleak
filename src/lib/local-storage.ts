export function readStorageItem(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorageItem(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // В приватном режиме или тестовом браузере localStorage может быть недоступен.
  }
}

export function removeStorageItem(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Игнорируем: приложение должно оставаться рабочим без локального хранилища.
  }
}
