# ARCHITECTURE.md — Трекер жизненных решений

**Дата:** 22.11.2026, сверено с кодом повторно 23.11.2026 (итоговая сдача ИДЗ1; код с 22.11 не менялся). Описывает код в `src/`. Требования и тексты — [PRD.md](PRD.md), внешний вид — [DESIGN.md](DESIGN.md).

## 1. Стек и устройство

- **React + Vite**, обычный JavaScript; маршрутизация — `react-router-dom`.
- **Интерфейс** — shadcn/ui (исходники в `src/components/ui/`) и Tailwind CSS 4; тема и свои стили — `src/index.css`.
- **Данные** — только в `localStorage` браузера. Сервера и API нет.

### Маршруты и страницы

Все маршруты описаны в `src/App.jsx`. Общая обёртка — `Layout` (шапка, маскот). Всё, кроме `/login`, находится внутри `RequireAuth`.

| Адрес | Страница (`src/pages/`) | Доступ |
|---|---|---|
| `/login` | `LoginPage.jsx` — вход и регистрация | всем; вошедшего отправляет на `/` |
| `/` | `TodayPage.jsx` — «Пора оценить» и «Все решения» | после входа |
| `/calendar` | `CalendarPage.jsx` — сетка месяца с метками | после входа |
| `/new` | `NewDecisionPage.jsx` — новое решение | после входа |
| `/decision/:id` | `DecisionPage.jsx` — график, лента, «Когда оценивать» | после входа |
| `/decision/:id/edit` | `EditDecisionPage.jsx` — правка капсулы (первые 24 ч) | после входа |
| `/decision/:id/review` | `ReviewPage.jsx` — оценка; `?item=<id>` — плановая | после входа |
| `*` | `NotFoundPage.jsx` — «Не найдено» | после входа |

### Слои

```
pages/          экраны: читают данные через хуки, вызывают методы repo
  ↓
components/     свои компоненты (DecisionForm, ScheduleManager, ScoreChart, ReviewCard, DateField, Mascot, MoodBlob…)
components/ui/  компоненты shadcn/ui
  ↓
storage/hooks.js        useDecisionsRepo, useDecisions, useDecision
  ↓
storage/decisionsRepo.js  решения: асинхронные list / get / create / update / updateSchedule / setReviewMode / addReview
storage/usersRepo.js      пользователи и сессия: register / login / logout / getSessionUser
  ↓
localStorage
```

- Страницы и компоненты не обращаются к `localStorage` напрямую — только через repo. Поэтому repo можно заменить на API, не переписывая интерфейс.
- Методы `decisionsRepo` асинхронные (возвращают Promise), хотя сейчас работают синхронно с localStorage.
- Каждый метод repo читает весь список решений пользователя, меняет его и записывает целиком.

### Вход: AuthContext и RequireAuth

- `src/main.jsx`: `AuthProvider` оборачивает `BrowserRouter` и `App`.
- `src/auth/AuthContext.jsx` — контекст `{ user, loggedOut, login, register, logout }`:
  - `user` — `{ id, name, email }` или `null`; при загрузке читается синхронно из `usersRepo.getSessionUser()`, поэтому экран входа не мелькает;
  - `loggedOut: true` — пользователь только что нажал «Выйти».
- `src/auth/RequireAuth.jsx` — без `user` делает `<Navigate to="/login">`; исходный адрес передаёт в `state.from` (после «Выйти» — без него). `LoginPage` после входа возвращает на `from.pathname + search + hash` или на `/`.
- `useDecisionsRepo()` (`hooks.js`) создаёт `createDecisionsRepo(user.id)` и пересоздаёт его при смене пользователя. Так каждый пользователь работает только со своим ключом.

### Логика без интерфейса — `src/lib/`

| Файл | Что внутри |
|---|---|
| `decisions.js` | поля капсулы `CAPSULE_FIELDS` / `CAPSULE_KEYS`, категории, шаблон дат, режимы и единицы повтора, `isValidRecurrence`, `addInterval`, `nextRecurringDate`, `reviewMode`, `canEdit` / `editDeadline` (24 ч), `pendingItems`, `dueItems`, `nextItem`, `sortedReviews`, `lastReview`, `alternativesList` |
| `dates.js` | даты `YYYY-MM-DD` в локальном поясе: `todayISO`, `addDays`, `addMonths`, форматирование по-русски |
| `rating.js` | `averageRating`, `formatAverage`, `ratingColors`, `ratingStyle` (CSS-переменные), `ratingMood` (лицо капли) |
| `sorting.js` | сортировка «Все решения»: `SORT_MODES`, `sortDecisions`, `groupByCategory` |
| `utils.js` | `cn()` и общие классы интерфейса |

## 2. Хранение: ключи localStorage

Ограничения хранения (один браузер и один адрес, нет сервера, хеш пароля в браузере и т. д.) — в [PRD.md, раздел 6](PRD.md#6-хранение-данных-и-ограничения). Здесь — только формат.

| Ключ | Кто пишет | Что хранит |
|---|---|---|
| `ldt:v1:users` | `usersRepo.js` | список пользователей браузера |
| `ldt:v1:session` | `usersRepo.js` | кто вошёл |
| `ldt:v1:<userId>:decisions` | `decisionsRepo.js` | решения одного пользователя |
| `ldt:v1:local:decisions` | приложение до появления входа, скрипты `demo-seed*.js` | резерв: записи до входа; приложение только читает его при первой регистрации |
| `ldt-backup-*` | вручную, из консоли | резервные копии; приложение их не читает и не пишет |

### `ldt:v1:users`

```json
{
  "schemaVersion": 1,
  "users": [
    {
      "id": "3f1c…-uuid",
      "name": "Аня",
      "email": "anya@example.test",
      "passwordKdf": {
        "algo": "PBKDF2-SHA-256",
        "iterations": 600000,
        "salt": "9b1f…(32 hex-знака)",
        "hash": "4e07…(64 hex-знака)"
      },
      "createdAt": "2026-11-22T10:15:00.000Z"
    }
  ]
}
```

### `ldt:v1:session`

```json
{ "userId": "3f1c…-uuid", "createdAt": "2026-11-22T10:15:00.000Z" }
```

### `ldt:v1:<userId>:decisions`

```json
{
  "schemaVersion": 1,
  "decisions": [
    {
      "id": "a7e2…-uuid",
      "userId": "3f1c…-uuid",
      "createdAt": "2026-11-01T18:00:00.000Z",
      "title": "Переехать в другой город",
      "decidedAt": "2026-11-01",
      "category": "Жильё и переезд",
      "reasons": "Больше возможностей для работы",
      "fears": "Будет одиноко",
      "alternatives": ["Остаться", "Переехать через год"],
      "influencers": "Сестра",
      "confidence": 7,
      "impact": 8,
      "recurrence": null,
      "schedule": [
        { "id": "s1", "dueDate": "2026-11-08", "reviewId": "r1" },
        { "id": "s2", "dueDate": "2026-12-01" }
      ],
      "reviews": [
        {
          "id": "r1",
          "createdAt": "2026-11-08T19:30:00.000Z",
          "scheduleItemId": "s1",
          "result": "Нашла квартиру, привыкаю",
          "desiredResultMet": "yes",
          "fearsMet": "no",
          "wouldDecideAgain": "yes",
          "preferredAlternative": null,
          "score": 8,
          "impact": 7
        }
      ]
    }
  ]
}
```

### `ldt:v1:local:decisions`

Тот же формат, `userId` в записях — `"local"`:

```json
{ "schemaVersion": 1, "decisions": [ { "id": "…", "userId": "local", "title": "…", "…": "…" } ] }
```

При первой регистрации в браузере (`ldt:v1:users` ещё пуст) `copyDecisionsToUser("local", <id>)` копирует эти решения в ключ нового пользователя и заменяет в копиях `userId`. Сам ключ `local` не меняется и не удаляется.

### `ldt-backup-*`

Копии записей, сделанные вручную из консоли перед заливкой демо-решений 15.11.2026: `ldt-backup-before-demo-2026-11-15` и `ldt-backup-before-demo2-2026-11-15` (PRD, «Ход работы» от 15.11.2026). В них сохранены записи пользователя из `ldt:v1:local:decisions` в том же формате, что и сам ключ:

```json
{ "schemaVersion": 1, "decisions": [ { "id": "…", "userId": "local", "title": "…", "…": "…" } ] }
```

Ни приложение (`src/`), ни скрипты `demo-seed*.js` эти ключи не создают и не читают. Код, которым копии сделаны, в проекте не сохранён, поэтому формат указан по описанию в PRD. Резервная копия перед авторизацией (22.11.2026) — не ключ localStorage, а JSON-файл со всеми ключами `ldt*`, скачанный из браузера.

## 3. Сущности и поля

Обозначения: **обяз.** — всегда есть в новых записях; *необяз.* — может отсутствовать или быть пустым; **совм.** — только для совместимости со старыми записями (новые записи это поле не получают; интерфейс не показывает или показывает как есть).

### User — элемент `ldt:v1:users.users[]`

| Поле | Тип | | Описание |
|---|---|---|---|
| `id` | string (UUID) | обяз. | `crypto.randomUUID()` |
| `name` | string | обяз. | без пробелов по краям |
| `email` | string | обяз. | в нижнем регистре, без пробелов по краям; уникален в браузере |
| `passwordKdf` | object | обяз. (с ИДЗ2) | хеш пароля: `{ algo: "PBKDF2-SHA-256", iterations: 600000, salt, hash }` — соль 16 байт и хеш 32 байта в hex (`crypto.subtle`). Сам пароль не хранится |
| `passwordHash` | string (hex, 64 знака) | только у старых аккаунтов | SHA-256 без соли (формат до ИДЗ2). При успешном входе заменяется на `passwordKdf` и удаляется |
| `createdAt` | string (ISO) | обяз. | момент регистрации |

В интерфейс (`AuthContext.user`) попадают только `id`, `name`, `email`.

### Session — `ldt:v1:session`

| Поле | Тип | | Описание |
|---|---|---|---|
| `userId` | string | обяз. | `User.id`; если такого пользователя нет — сессия удаляется |
| `createdAt` | string (ISO) | обяз. | момент входа |

### Decision — элемент `decisions[]`

| Поле | Тип | | Описание |
|---|---|---|---|
| `id` | string (UUID) | обяз. | |
| `userId` | string | обяз. | владелец: `User.id` или `"local"` |
| `createdAt` | string (ISO) | обяз. | момент записи; от него считаются 24 ч на правку |
| `title` | string | обяз. | название |
| `decidedAt` | string `YYYY-MM-DD` | обяз. | дата принятия решения |
| `category` | string | *необяз.* | одна из 8 категорий или `""` («Без категории») |
| `reasons` | string | *необяз.* | желаемый результат решения (ключ со старым названием «Почему я так решил») |
| `fears` | string | *необяз.* | страхи и риски (ключ со старым названием «Страхи и ожидания») |
| `alternatives` | string[] | *необяз.* | какие были альтернативы; **совм.:** в старых записях — одна строка, делится по переносам (`alternativesList`) |
| `influencers` | string | *необяз.* | кто повлиял |
| `confidence` | number 1–10 | обяз. | уверенность; стартовая точка графика |
| `impact` | number 1–10 | обяз. | влияние на жизнь; **совм.:** у записей до 13.11.2026 может не быть |
| `recurrence` | `{ every: 1–99, unit: "day" \| "week" \| "month" }` или `null` | обяз. | правило регулярного режима |
| `schedule` | ScheduleItem[] | обяз. | даты оценок, может быть пустым |
| `reviews` | Review[] | обяз. | оценки, может быть пустым |
| `summary` | string | **совм.** | «Суть решения», убрана 13.11.2026, не показывается |
| `risks` | string | **совм.** | «Чем я рискую», убрано 13.11.2026, не показывается |
| `forecast` | string | **совм.** | «Прогноз», убран 13.11.2026, не показывается |

Поля капсулы (`title` … `impact`) записываются только через `CAPSULE_KEYS`: `create` и `update` берут из входных данных только их.

### ScheduleItem — элемент `Decision.schedule[]` (расписание и плановые оценки)

| Поле | Тип | | Описание |
|---|---|---|---|
| `id` | string | обяз. | |
| `dueDate` | string `YYYY-MM-DD` | обяз. | дата оценки |
| `reviewId` | string | *необяз.* | есть — дата закрыта этой оценкой; нет — дата ждёт оценки |

Правила:
- **По датам:** список дат из шаблона и своих. Незакрытые даты меняет `updateSchedule`; закрытые не трогаются.
- **Регулярно:** хранится `recurrence` и одна незакрытая дата. После плановой оценки, если незакрытых дат не осталось, `addReview` добавляет `nextRecurringDate` — «закрытая дата + интервал», строго позже сегодня (просрочки не копятся).
- **Плановая оценка** — Review, у которого `scheduleItemId` указывает на дату; у этой даты появляется `reviewId`. **Внеплановая** («Оценить сейчас») — `scheduleItemId: null`, расписание не меняется.

### Review — элемент `Decision.reviews[]` (оценка)

| Поле | Тип | | Описание |
|---|---|---|---|
| `id` | string | обяз. | |
| `createdAt` | string (ISO) | обяз. | момент оценки; дата точки на графике |
| `scheduleItemId` | string или `null` | обяз. | плановая или внеплановая |
| `result` | string | обяз. (может быть `""`) | результат решения |
| `desiredResultMet` | `"yes"` \| `"no"` | обяз. | сбылся ли желаемый результат |
| `fearsMet` | `"yes"` \| `"no"` | обяз. | сбылись ли страхи и риски |
| `wouldDecideAgain` | `"yes"` \| `"no"` | обяз. | принял бы такое решение снова |
| `preferredAlternative` | string или `null` | обяз. | выбранная альтернатива; только при `wouldDecideAgain = "no"`, иначе `null` |
| `score` | number 1–10 | обяз. | удачность; точка графика |
| `impact` | number 1–10 | обяз. | влияние на жизнь; **совм.:** у старых оценок может не быть |
| `note` | string | **совм.** | заметка старых оценок; показывается как «Заметка» |
| `forecastOutcome` | string | **совм.** | «Сбылся ли прогноз», не показывается |
| `updatedForecast` | string | **совм.** | «Обновлённый прогноз», не показывается |

У оценок до 13.11.2026 может не быть `result`, `desiredResultMet`, `fearsMet`, `wouldDecideAgain`, `preferredAlternative`: карточка оценки (`ReviewCard`) показывает только то, что есть.

### Вычисляемые значения (не хранятся)

| Значение | Где считается | Правило |
|---|---|---|
| Режим оценок | `reviewMode` (`decisions.js`) | есть `recurrence` → «Регулярно»; иначе есть незакрытые даты → «По датам»; иначе «Не напоминать» |
| Можно редактировать | `canEdit` (`decisions.js`) | `now < createdAt + 24 ч`; repo тоже запрещает `update` после срока |
| Средняя оценка | `averageRating` (`rating.js`) | среднее всех `score` и `impact` из всех оценок; без оценок — `null`; показ — «7,5» |
| Цвет по средней | `ratingColors`, `ratingStyle` (`rating.js`) | плавно розовый (1) → жёлтый (5,5) → зелёный (10); переменные `--rating-bg`, `--rating-fg`, `--rating-blob` |
| Лицо капли | `ratingMood` (`rating.js`) | без оценок — `sleepy`, < 4 — `sad`, < 7 — `neutral`, иначе `happy` |
| «Пора оценить» | `dueItems` (`decisions.js`), `TodayPage.jsx` | незакрытые даты с `dueDate <= сегодня`; решение показано один раз с самой ранней датой и «ещё N в очереди» |
| Метка срока | `DueLabel.jsx` | «сегодня», «просрочено N дн», «через N дн» |
| Следующая оценка | `nextItem` (`decisions.js`) | самая ранняя незакрытая дата |
| Последняя оценка | `lastReview` (`decisions.js`) | `score` оценки с самым поздним `createdAt` |
| Метки календаря | `collectEvents` (`CalendarPage.jsx`) | ● — `decidedAt`; для каждой даты расписания: ✓ — есть `reviewId`, ! — `dueDate < сегодня`, ○ — иначе |
| Точки графика | `ScoreChart.jsx` | стартовая ○ — `confidence` на `decidedAt`, дальше ● — `score` каждой оценки по дате `createdAt`; равный шаг |
| Сортировка | `sorting.js` | по `decidedAt`, по средней оценке (без оценок — в конце), папки по `category` |

## 4. Связи

```mermaid
erDiagram
    USER ||--o{ DECISION : "владеет (userId)"
    USER ||--o| SESSION : "вошёл (userId)"
    DECISION ||--o{ SCHEDULE_ITEM : "schedule"
    DECISION ||--o{ REVIEW : "reviews"
    SCHEDULE_ITEM |o--o| REVIEW : "reviewId и scheduleItemId"

    USER {
        string id PK
        string name
        string email "уникален"
        object passwordKdf "PBKDF2 с солью"
        string createdAt
    }
    SESSION {
        string userId FK
        string createdAt
    }
    DECISION {
        string id PK
        string userId FK
        string createdAt
        string title
        string decidedAt
        string category
        string reasons
        string fears
        array alternatives
        string influencers
        int confidence
        int impact
        object recurrence "или null"
    }
    SCHEDULE_ITEM {
        string id PK
        string dueDate
        string reviewId FK "если закрыта"
    }
    REVIEW {
        string id PK
        string createdAt
        string scheduleItemId FK "или null"
        string result
        string desiredResultMet
        string fearsMet
        string wouldDecideAgain
        string preferredAlternative
        int score
        int impact
    }
```

Связи хранятся вложенно: `schedule` и `reviews` — массивы внутри решения, решения — массив под ключом пользователя. Отдельных таблиц нет.

## 5. Основной сценарий

```mermaid
sequenceDiagram
    actor U as Пользователь
    participant P as Страницы
    participant A as AuthContext
    participant UR as usersRepo
    participant DR as decisionsRepo
    participant LS as localStorage

    U->>P: открывает /new без входа
    P->>A: RequireAuth проверяет user
    A-->>P: user = null
    P-->>U: /login (state.from = /new)
    U->>P: email и пароль, «Войти»
    P->>A: login()
    A->>UR: login({ email, password })
    UR->>LS: читает ldt:v1:users, сверяет PBKDF2 с солью
    UR->>LS: пишет ldt:v1:session
    UR-->>A: { id, name, email }
    A-->>P: user задан, возврат на /new
    U->>P: заполняет капсулу и «Когда оценивать», «Сохранить решение»
    P->>DR: create(капсула, schedule, recurrence)
    DR->>LS: пишет ldt:v1:userId:decisions
    DR-->>P: решение с id
    P-->>U: /decision/id
    U->>P: «Оценить» (из «Пора оценить» или «Оценить сейчас»)
    P-->>U: /decision/id/review?item=itemId, капсула и прошлые оценки рядом
    U->>P: ответы да / нет, удачность, влияние, «Сохранить оценку»
    P->>DR: addReview(id, оценка)
    DR->>LS: дописывает Review, закрывает дату (reviewId), при повторе добавляет следующую
    DR-->>P: обновлённое решение
    P-->>U: /decision/id
    P->>DR: get(id) через useDecision
    DR->>LS: читает решения
    DR-->>P: решение
    P-->>U: график (confidence, затем score), средняя оценка и цвет, лента
```

## 6. Состояния входа

```mermaid
stateDiagram-v2
    state "Не вошёл" as LoggedOut
    state "Экран /login: вход" as LoginMode
    state "Экран /login: регистрация" as RegisterMode
    state "Вошёл" as LoggedIn

    [*] --> LoggedIn : есть ldt v1 session и пользователь найден
    [*] --> LoggedOut : сессии нет или пользователь не найден
    LoggedOut --> LoginMode : любой адрес ведёт на /login
    LoginMode --> RegisterMode : переключатель «Регистрация»
    RegisterMode --> LoginMode : переключатель «Вход»
    LoginMode --> LoginMode : ошибка в полях или неверный email или пароль
    RegisterMode --> RegisterMode : ошибка в полях или email занят
    LoginMode --> LoggedIn : верные email и пароль, записана сессия
    RegisterMode --> LoggedIn : новый пользователь и сессия, при первом пользователе копия local
    LoggedIn --> LoggedIn : перезагрузка или перезапуск сервера
    LoggedIn --> LoggedOut : «Выйти», сессия удалена
```

После входа открывается исходный адрес (`state.from`) или «Сегодня». После «Выйти» — /login без исходного адреса, следующий вход ведёт на «Сегодня».

## 7. Ограничения хранения

См. [PRD.md, раздел 6 «Хранение данных и ограничения»](PRD.md#6-хранение-данных-и-ограничения): что данные живут в одном браузере на одном адресе, нет сервера и серверной проверки прав, хеш пароля хранится в браузере, очистка браузера удаляет всё, `crypto.subtle` только на localhost или https, объём localStorage.
