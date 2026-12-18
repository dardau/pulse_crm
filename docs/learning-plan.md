# Учебный план: Angular на этом проекте за 9 недель

Каждая неделя состоит из трёх частей:

1. **Теория**: что прочитать на [angular.dev](https://angular.dev) и [rxjs.dev](https://rxjs.dev).
2. **Разбор кода**: какие файлы проекта открыть и понять построчно.
   Проверка понимания: объяснить вслух, зачем каждая строка, не заглядывая в доки.
3. **Задание**: что сделать в проекте своими руками. Каждое задание делается
   в отдельной ветке и сливается через pull request с зелёным CI.

Правило: не переходить к следующей неделе, пока задание не работает и не покрыто тестом.

---

## Неделя 1. TypeScript, Nx и структура проекта

**Теория:** generics, union и literal types, `Record`, `Omit`, `as const`,
strict mode. Nx: проекты, таргеты, теги, граф зависимостей.

**Разбор кода:**

- `packages/shared/models/src/lib/client.model.ts`, `pagination.model.ts`.
  Почему `ClientInput = Omit<Client, 'id' | 'createdAt'>`? Как
  `(typeof CLIENT_SORT_FIELDS)[number]` превращает массив в тип?
- `eslint.config.mjs`: правило `enforce-module-boundaries`.
- `npx nx graph`: посмотреть граф зависимостей.

**Задание:**

- Добавить поле `website?: string` в модель клиента и пройти по всем ошибкам
  компилятора, пока проект не соберётся.
- Попробовать импортировать `@pulse/api-clients` во фронтенд и прочитать ошибку линтера.

## Неделя 2. Компоненты, шаблоны, control flow

**Теория:** standalone-компоненты, `input()` / `output()`, `@if` / `@for` / `@let`,
`ng-content`, pipes, `ChangeDetectionStrategy.OnPush`.

**Разбор кода:**

- `packages/web/ui/src/lib/paginator`: `input.required`, `computed`, `output`.
- `sort-header`: проекция контента, `aria-sort`.
- `badge`: стили с привязкой `[class]`.

**Задание:**

- Компонент `ui-empty-state` (иконка, заголовок, текст, слот для кнопки)
  и использование его в пустой таблице.
- Unit-тест для `SortHeaderComponent`: клик по активной колонке меняет направление.

## Неделя 3. Сервисы, DI, HTTP

**Теория:** `inject()`, `providedIn: 'root'`, иерархия инжекторов,
`HttpClient`, functional interceptors, `HttpTestingController`.

**Разбор кода:**

- `packages/web/data-access/src/lib/clients-api.service.ts` и его тест.
- `apps/web/src/app/core/http-error.interceptor.ts`: почему 422 не показывается тостом.
- `apps/web/src/app/app.config.ts`: провайдеры приложения.

**Задание:**

- Interceptor, который показывает глобальный индикатор загрузки (тонкая полоса
  вверху страницы), пока есть активные запросы. Счётчик храните в signal.
- Тест на interceptor.

## Неделя 4. Signals и RxJS

**Теория:** `signal`, `computed`, `effect`, `linkedSignal`, `resource` / `rxResource`.
RxJS: `switchMap`, `debounceTime`, `distinctUntilChanged`, `catchError`, отписка,
`toSignal` / `toObservable`. Когда что выбирать.

**Разбор кода:**

- `client-list.component.ts`: весь поток URL → signal → запрос.
  Почему `linkedSignal` для `page`? Что будет, если заменить его на `computed`?
- Поиск: почему debounce сделан через `toObservable` + `debounceTime`,
  а не через `effect`?

**Задание:**

- Фильтр по менеджеру (select) и по диапазону выручки (от/до), с поддержкой
  на сервере и в URL. Обновить `parseClientQuery`/`serializeClientQuery` и тесты.

## Неделя 5. Роутинг

**Теория:** lazy loading (`loadComponent`, `loadChildren`), guards, resolvers,
`withComponentInputBinding`, query params, `title`.

**Разбор кода:**

- `apps/web/src/app/app.routes.ts`, `feature-clients/src/lib/clients.routes.ts`.
- `unsaved-changes.guard.ts`.
- `client-details.component.ts`: `id` приходит как `input()` из URL.

**Задание:**

- Вкладки в карточке клиента (`/clients/:id/info`, `/clients/:id/contacts`,
  `/clients/:id/history`) через дочерние маршруты.
- Страница 404 вместо редиректа на список.

## Неделя 6. Сложные формы

**Теория:** typed Reactive Forms, `NonNullableFormBuilder`, `FormArray`,
sync/async/cross-field валидаторы, `ControlValueAccessor`, `updateOn`.

**Разбор кода:**

- `client-form.model.ts`: как строится типизированная форма.
- `validators.ts`: почему `timer()` в async-валидаторе работает как debounce.
- `tags-input.component.ts`: полный цикл `ControlValueAccessor`.
- `client-form.component.ts`: как ошибки 422 с сервера попадают в поля.

**Задание:**

- Контрол `ui-phone-input` с маской `+7 (XXX) XXX-XX-XX` через `ControlValueAccessor`.
- Автосохранение черновика формы в `localStorage` и предложение восстановить его.
- Многошаговая форма (stepper): «Основное → Адрес → Контакты».

## Неделя 7. Состояние и второй модуль

**Теория:** NgRx Signals Store (`signalStore`, `withState`, `withComputed`,
`withMethods`, `rxMethod`), когда store нужен, а когда нет.

**Задание (самое большое):**

- Модуль **Сделки**: модель `Deal` (клиент, сумма, этап, дата), API с пагинацией,
  библиотеки `packages/api/deals` и `packages/web/feature-deals`.
- Kanban-воронка по этапам с drag-and-drop (`@angular/cdk/drag-drop`).
  Перенос карточки меняет этап с оптимистичным обновлением и откатом при ошибке.
- Состояние воронки в NgRx Signals Store.

## Неделя 8. Авторизация и производительность

**Теория:** JWT, refresh-токены, guards по ролям. Zoneless change detection,
`@defer`, анализ бандла, Angular DevTools Profiler.

**Задание:**

- Логин (на сервере простые пользователи в памяти), JWT в interceptor,
  `authGuard`, роли `admin` / `manager` / `viewer`: viewer не видит кнопок изменения.
- Перевести приложение на zoneless (`provideZonelessChangeDetection`, убрать zone.js)
  и проверить, что формы и асинхронная валидация обновляют экран.
- `@defer` для тяжёлых частей, замер Lighthouse до и после.

## Неделя 9. Тесты, CI и подача проекта

**Теория:** тестовая пирамида, Playwright (locators, fixtures, trace viewer),
coverage.

**Задание:**

- E2E-сценарии: создание клиента, редактирование, удаление, сделка в воронке.
- Покрытие unit-тестами не ниже 80% в `data-access`, `ui` и формах
  (`npx nx test <project> --coverage`).
- Деплой: фронтенд на Vercel/Netlify, API на Render. Ссылка на демо в README.
- Обновить README: скриншоты, GIF, раздел «Решения и почему».

---

## Вопросы для самопроверки

1. Почему состояние таблицы хранится в URL, а не в сервисе?
2. Чем `computed` отличается от `linkedSignal`, а `effect` от `toObservable`?
3. Что произойдёт с HTTP-запросом, если быстро трижды сменить страницу? Где это видно в коде?
4. Почему валидация БИН/ИИН лежит в `shared/models`, а не во фронтенде?
5. Как Angular узнаёт, что `ui-tags-input` можно использовать с `formControlName`?
6. Зачем в форме `getRawValue()`, а не `value`?
7. Что ломается при переходе на zoneless и почему?
8. Какие правила зависимостей проверяет линтер и что они защищают?
