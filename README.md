# Pulse CRM

Мини-CRM на Angular 22: таблица клиентов с серверной пагинацией, сортировкой
и фильтрами, карточка клиента и сложная форма с валидацией.
Nx-монорепозиторий: фронтенд, API на Express и общие библиотеки.

## Возможности

- **Таблица клиентов**: серверная пагинация, сортировка по колонкам, фильтры
  по статусу и типу, поиск с debounce. Всё состояние хранится в URL, поэтому
  работают перезагрузка, кнопки «назад/вперёд» и ссылки на отфильтрованный
  список.
- **Карточка клиента**: данные, теги, контактные лица, удаление.
- **Форма создания и редактирования**:
  - типизированные Reactive Forms, вложенная группа (адрес), `FormArray` (контакты);
  - условные поля: БИН для компании, ИИН для физлица, контакты только у компании;
  - свои валидаторы: БИН/ИИН с проверкой контрольной цифры, телефон +7;
  - асинхронная проверка занятости email на сервере;
  - кросс-полевая валидация (у компании должен быть контакт);
  - свой контрол тегов через `ControlValueAccessor`;
  - ошибки сервера (422) показываются рядом с полями;
  - защита от ухода со страницы с несохранёнными изменениями (`canDeactivate`).
- Уведомления, единая обработка HTTP-ошибок через interceptor.

## Стек

Angular 22 (standalone, signals, `rxResource`, `linkedSignal`, новый control flow),
RxJS, TypeScript (strict), Nx 24, Express, Vitest, Playwright, ESLint, Prettier,
GitHub Actions.

## Архитектура

```
apps/
  web/                  Angular-приложение: shell, роутинг, interceptor
  web-e2e/              e2e-тесты (Playwright)
  api/                  REST API на Express
packages/
  shared/models/        типы, валидация и формат запроса, общие для фронта и API
  api/clients/          логика API: фильтрация, сортировка, пагинация, валидация
  web/data-access/      HTTP-слой фронтенда
  web/ui/               переиспользуемые компоненты: paginator, sort-header, tags-input, toasts
  web/feature-clients/  страницы клиентов: список, карточка, форма
```

Зависимости между библиотеками ограничены тегами `scope:*` и `type:*`
(`@nx/enforce-module-boundaries`): например, фронтенд не может импортировать код API.

**Поток данных в таблице:**

```
URL (?page=2&sort=name:asc&status=active)
  → query signal (parseClientQuery)
  → rxResource → GET /api/clients
  → таблица
```

Таблица никогда не меняет запрос напрямую, она переходит на новый URL.
Один и тот же формат запроса (`parseClientQuery` / `serializeClientQuery`)
используется в браузере и на сервере.

## API

| Метод  | Путь                           | Описание                                                                       |
| ------ | ------------------------------ | ------------------------------------------------------------------------------ |
| GET    | `/api/clients`                 | список: `page`, `pageSize`, `sort=field:asc\|desc`, `search`, `status`, `type` |
| GET    | `/api/clients/:id`             | один клиент                                                                    |
| POST   | `/api/clients`                 | создать (422 при ошибках)                                                      |
| PUT    | `/api/clients/:id`             | обновить                                                                       |
| DELETE | `/api/clients/:id`             | удалить                                                                        |
| GET    | `/api/clients/email-available` | проверка email: `email`, `excludeId`                                           |

Данные хранятся в памяти и генерируются при старте (137 клиентов).

## Запуск

```bash
npm install
npx nx serve web          # API на :3333 и фронтенд на :4200
```

Чтобы увидеть состояния загрузки, можно добавить задержку API:

```bash
API_DELAY_MS=600 npx nx serve web
```

## Проверки

```bash
npx nx run-many -t lint test typecheck build
npx playwright install chromium
npx nx e2e web-e2e
```

## План развития

Учебный план и следующие задачи: [docs/learning-plan.md](docs/learning-plan.md).
