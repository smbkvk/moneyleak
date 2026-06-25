# MoneyLeak: список нужных ассетов

Этот документ — инвентаризация будущих кастомных изображений и иконок. Сейчас приложение может работать на существующих SVG/PWA-placeholder и lucide-иконках; новые ассеты не подключены намеренно.

## 1. App branding

| Ассет | Файл | Путь | Размер | Где используется | Приоритет |
|---|---|---|---|---|---|
| Логотип MoneyLeak | `logo.svg` | `public/brand/logo.svg` | SVG, адаптивный | Header, sidebar, landing, auth | high |
| Favicon | `favicon.ico` | `public/favicon.ico` | 32x32, 48x48 | Browser tab | high |
| PWA icon 192 | `icon-192.png` | `public/icons/icon-192.png` | 192x192 | PWA manifest, Android install | high |
| PWA icon 512 | `icon-512.png` | `public/icons/icon-512.png` | 512x512 | PWA manifest, splash/install | high |
| OpenGraph preview | `og-preview.png` | `public/og/og-preview.png` | 1200x630 | Social sharing, Vercel previews | medium |

## 2. Navigation icons

| Ассет | Файл | Путь | Размер | Где используется | Приоритет |
|---|---|---|---|---|---|
| Главная / Dashboard | `nav-dashboard.svg` | `public/icons/navigation/` | 24x24 SVG | Bottom nav, sidebar | medium |
| Операции | `nav-operations.svg` | `public/icons/navigation/` | 24x24 SVG | Bottom nav, sidebar | medium |
| Аналитика | `nav-analytics.svg` | `public/icons/navigation/` | 24x24 SVG | Bottom nav, sidebar | medium |
| Утечки | `nav-leaks.svg` | `public/icons/navigation/` | 24x24 SVG | Bottom nav, sidebar | medium |
| Ещё | `nav-more.svg` | `public/icons/navigation/` | 24x24 SVG | Bottom nav | low |
| Настройки | `nav-settings.svg` | `public/icons/navigation/` | 24x24 SVG | Sidebar, More | low |
| Цели | `nav-goals.svg` | `public/icons/navigation/` | 24x24 SVG | Sidebar, More | medium |
| Челленджи | `nav-challenges.svg` | `public/icons/navigation/` | 24x24 SVG | Sidebar, More | medium |
| Категории | `nav-categories.svg` | `public/icons/navigation/` | 24x24 SVG | Sidebar, More | low |
| Регулярные платежи | `nav-recurring.svg` | `public/icons/navigation/` | 24x24 SVG | Sidebar, More | medium |
| Premium | `nav-premium.svg` | `public/icons/navigation/` | 24x24 SVG | Sidebar, More, Premium page | low |

## 3. Finance category icons

| Категория | Файл | Путь | Размер | Где используется | Приоритет |
|---|---|---|---|---|---|
| Еда | `category-food.svg` | `public/icons/categories/` | 32x32 SVG | Expense cards, analytics, category list | high |
| Доставка | `category-delivery.svg` | `public/icons/categories/` | 32x32 SVG | Leaks, expenses, challenges | high |
| Такси | `category-taxi.svg` | `public/icons/categories/` | 32x32 SVG | Leaks, expenses, challenges | high |
| Кофе | `category-coffee.svg` | `public/icons/categories/` | 32x32 SVG | Leaks, expenses, challenges | high |
| Маркетплейсы | `category-marketplaces.svg` | `public/icons/categories/` | 32x32 SVG | Leaks, expenses, challenges | high |
| Подписки | `category-subscriptions.svg` | `public/icons/categories/` | 32x32 SVG | Recurring, leaks, expenses | high |
| Развлечения | `category-entertainment.svg` | `public/icons/categories/` | 32x32 SVG | Expenses, analytics | medium |
| Учёба | `category-education.svg` | `public/icons/categories/` | 32x32 SVG | Expenses, analytics | medium |
| Другое | `category-other.svg` | `public/icons/categories/` | 32x32 SVG | Fallback category | high |

## 4. Income source icons

| Источник | Файл | Путь | Размер | Где используется | Приоритет |
|---|---|---|---|---|---|
| Зарплата | `income-salary.svg` | `public/icons/income/` | 32x32 SVG | Income cards, operations | medium |
| Подработка | `income-sidejob.svg` | `public/icons/income/` | 32x32 SVG | Income cards, operations | medium |
| Стипендия | `income-scholarship.svg` | `public/icons/income/` | 32x32 SVG | Income cards, operations | low |
| Перевод | `income-transfer.svg` | `public/icons/income/` | 32x32 SVG | Income cards, operations | medium |
| Подарок | `income-gift.svg` | `public/icons/income/` | 32x32 SVG | Income cards, operations | low |
| Возврат долга | `income-debt-return.svg` | `public/icons/income/` | 32x32 SVG | Income cards, operations | low |
| Другое | `income-other.svg` | `public/icons/income/` | 32x32 SVG | Fallback source | medium |

## 5. Empty state illustrations

| Состояние | Файл | Путь | Размер | Где используется | Приоритет |
|---|---|---|---|---|---|
| Нет расходов | `empty-expenses.svg` | `public/illustrations/empty/` | 240x180 SVG | `/expenses`, dashboard | high |
| Нет доходов | `empty-income.svg` | `public/illustrations/empty/` | 240x180 SVG | `/income` | high |
| Нет целей | `empty-goals.svg` | `public/illustrations/empty/` | 240x180 SVG | `/goals` | medium |
| Нет регулярных платежей | `empty-recurring.svg` | `public/illustrations/empty/` | 240x180 SVG | `/recurring` | medium |
| Нет аналитики | `empty-analytics.svg` | `public/illustrations/empty/` | 240x180 SVG | `/analytics`, `/review` | medium |
| Нет утечек | `empty-leaks.svg` | `public/illustrations/empty/` | 240x180 SVG | `/leaks` | high |
| Нет операций | `empty-operations.svg` | `public/illustrations/empty/` | 240x180 SVG | `/operations` | high |

## 6. Marketing / landing images

| Ассет | Файл | Путь | Размер | Где используется | Приоритет |
|---|---|---|---|---|---|
| Hero mockup | `landing-hero-mockup.png` | `public/marketing/` | 1200x900 | Landing hero | high |
| Dashboard preview | `dashboard-preview.png` | `public/marketing/` | 1200x900 | Landing features | medium |
| Financial review preview | `review-preview.png` | `public/marketing/` | 1200x900 | Landing / premium narrative | medium |
| Mobile screenshots set | `mobile-dashboard.png`, `mobile-analytics.png`, `mobile-leaks.png` | `public/marketing/screenshots/` | 390x844 | App Store-like promo, README, socials | low |
