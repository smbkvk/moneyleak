# MoneyLeak

MoneyLeak — мобильное PWA-style приложение для учёта расходов, поиска финансовых утечек, целей накопления, челленджей и rule-based финансового разбора месяца.

Приложение работает в двух режимах:

- Демо-режим: данные хранятся в `localStorage`.
- Режим аккаунта: при настроенном Supabase и входе пользователя данные сохраняются в Supabase.

## Локальный запуск

Нужен Node.js 20 или новее.

```bash
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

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

Если Supabase-переменные не заполнены, приложение продолжит работать в демо-режиме. Не добавляйте секретные ключи в публичные переменные и не коммитьте `.env.local`.

## Supabase setup

1. Создайте проект в Supabase.
2. Скопируйте `Project URL` в `NEXT_PUBLIC_SUPABASE_URL`.
3. Скопируйте anon public key в `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Выполните SQL из `supabase/schema.sql` в Supabase SQL Editor.
5. Включите email/password auth в настройках Supabase, если он выключен.

RLS-политики уже описаны в `supabase/schema.sql`: пользователь может читать и менять только свои записи.

## Деплой на Vercel

1. Импортируйте репозиторий в Vercel.
2. Добавьте environment variables:
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Запустите deploy.

Если Supabase не настроен в окружении Vercel, приложение также откроется в демо-режиме.

## PWA

PWA manifest находится в `public/manifest.json`, иконки — в `public/icons`. Приложение настроено для standalone-режима и стартует с `/dashboard`.

## Структура

- `src/app` — страницы App Router и стили
- `src/components` — переиспользуемые UI-компоненты
- `src/features` — repository layer для localStorage/Supabase
- `src/store` — клиентские hooks/providers
- `src/lib` — утилиты, аналитика, Supabase helpers
- `src/types` — общие TypeScript-типы
- `supabase/schema.sql` — схема базы и RLS-политики
