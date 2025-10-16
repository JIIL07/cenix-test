# Vprok.ru Parser

Парсер для сайта vprok.ru, состоящий из двух частей.

## Требования:
- Node.js (версия 14 или выше)
- Google Chrome браузер

## Установка:

### 1. Установка зависимостей:
```bash
npm install
```

### 2. Установка браузера для Puppeteer:
```bash
npx puppeteer browsers install chrome
```

**Важно:** Если у вас уже установлен Google Chrome, убедитесь, что он находится по пути:
- Windows: `C:\Program Files\Google\Chrome\Application\chrome.exe`
- macOS: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
- Linux: `/usr/bin/google-chrome` или `/usr/bin/chromium-browser`

## Часть 1: Парсинг страницы товара с помощью Puppeteer

Скрипт `puppeteer.js` парсит страницу товара, выбирает регион, делает скриншот и извлекает данные о товаре.

### Использование:
```bash
node puppeteer.js <URL_товара> "<регион>"
```

### Пример:
```bash
node puppeteer.js https://www.vprok.ru/product/domik-v-derevne-dom-v-der-moloko-ster-3-2-950g--309202 "Санкт-Петербург и область"
```

### Результат:
- `screenshot.jpg` - скриншот страницы товара
- `product.txt` - данные о товаре (цена, старая цена, рейтинг, количество отзывов)

## Часть 2: Парсинг категории через API

Скрипт `api-parser.js` анализирует API запросы сайта и собирает данные о товарах из категории.

### Использование:
```bash
node api-parser.js <URL_категории>
```

### Пример:
```bash
node api-parser.js https://www.vprok.ru/catalog/7382/pomidory-i-ovoschnye-nabory
```

### Результат:
- `products-api.txt` - данные о всех товарах в категории

## Зависимости:
- puppeteer - для автоматизации браузера
- axios - для HTTP запросов
