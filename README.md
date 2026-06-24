# MoneyLeak

MoneyLeak — мобильное PWA-style приложение для учёта расходов, поиска финансовых утечек, целей накопления, челленджей, регулярных платежей и rule-based финансового разбора месяца.

Приложение работает в двух режимах:

- Демо-режим: данные хранятся в `localStorage`.
- Режим аккаунта: при настроенном Supabase и входе пользователя данные сохраняются в Supabase.

## Локальный запуск

Нужен Node.js 20 или новее.

```bash
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000). Если порт занят, Next.js может запуститься на следующем свободном порту.

## Проверки

```bash
npm run typecheck
npm run lint
npm run build
```

## Переменные окружения

Скопируйте `.env.example` в `.env.local`.

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Если Supabase-переменные пустые, приложение продолжит работать в демо-режиме. Не добавляйте секретные ключи в публичные `NEXT_PUBLIC_*` переменные и не коммитьте `.env.local`.

## Supabase setup

1. Создайте проект в Supabase.
2. Скопируйте `Project URL` в `NEXT_PUBLIC_SUPABASE_URL`.
3. Скопируйте anon public key в `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Выполните SQL из `supabase/schema.sql` в Supabase SQL Editor.
5. Включите email/password auth в настройках Supabase, если он выключен.

RLS-политики уже описаны в `supabase/schema.sql`: пользователь может читать и менять только свои записи.

## Демо-данные

В настройках есть кнопки:

- `Загрузить демо-данные`
- `Очистить демо-данные`

Демо-набор включает профиль, доходы, расходы, утечки, цели, взносы, категории, лимиты, челленджи и регулярные платежи. В режиме аккаунта демо-данные не записываются в Supabase, чтобы не смешивать тестовые данные с реальными.

## Деплой на Vercel

1. Импортируйте репозиторий в Vercel.
2. Добавьте environment variables:
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Запустите deploy.

Если Supabase не настроен в окружении Vercel, MoneyLeak откроется в демо-режиме.

## PWA

Manifest находится в `public/manifest.json`, иконки — в `public/icons`. Приложение настроено для standalone-режима и стартует с `/dashboard`.

## Структура

- `src/app` — страницы App Router и стили.
- `src/components` — переиспользуемые UI-компоненты.
- `src/features` — repository layer для localStorage/Supabase.
- `src/store` — клиентские hooks/providers.
- `src/lib` — утилиты, аналитика, демо-данные, Supabase helpers.
- `src/types` — общие TypeScript-типы.
- `supabase/schema.sql` — схема базы и RLS-политики.
