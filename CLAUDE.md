# Трекер жизненных решений

Требования к первой версии — в [PRD.md](PRD.md). Перед любой работой над функциональностью сверяйся с ним; функции из раздела «Дополнительные» и «Что не входит в v1» не добавлять без согласования.

**Состояние (23.11.2026):** итоговая часть ИДЗ1 сдана. v1 готова: сайт на второй версии DESIGN.md, mock-авторизация, хранение в localStorage. Все пункты [AUDIT_ITOG.md](AUDIT_ITOG.md) — «готово». Дальнейшие изменения — только по согласованию; каждое фиксировать в «Ходе работы» PRD.

Документы (корень проекта):
- [PRD.md](PRD.md) — требования и «Ход работы»;
- [DESIGN.md](DESIGN.md) — вид;
- [ARCHITECTURE.md](ARCHITECTURE.md) — устройство кода и структура данных;
- [README.md](README.md) — запуск для проверяющего;
- [REFERENCE_COMPARISON.md](REFERENCE_COMPARISON.md) — сравнение с референсами и источники образцов;
- [AUDIT_ITOG.md](AUDIT_ITOG.md) — сверка с требованиями сдачи;
- [РЕФЛЕКСИЯ.md](РЕФЛЕКСИЯ.md) — текст пользователя, не править;
- образцы — `референсы_v2`; папка сдачи — `ИДЗ1_Липинская_София` (копии документов, скриншоты `итог`, референсы с `ИСТОЧНИКИ.txt`). Копии в папке сдачи обновлять только по просьбе пользователя, прежние сохранять в `архив_сдачи_<дата>`;
- архив сдачи — `C:\Users\sofia\Downloads\UX_ИДЗ1_Липинская_София.zip` (без `node_modules`, `dist`, `архив_сдачи_*`).

- Стек: React + Vite (JavaScript), `react-router-dom`, данные в localStorage через `src/storage/decisionsRepo.js`.
- Интерфейс — shadcn/ui + Tailwind CSS 4: компоненты в `src/components/ui/`, тема и свои стили в `src/index.css` (свои — в слое `app`). Новые элементы интерфейса делать на компонентах shadcn. Другие библиотеки компонентов не подключать. Подробности — раздел 7 PRD и [MIGRATION_SHADCN.md](MIGRATION_SHADCN.md).
- Целевой внешний вид — [DESIGN.md](DESIGN.md) (формат по [design-spec.md](design-spec.md)): цвета, типографика, отступы, скругления, запреты. С 22.11.2026 — вторая версия: палитра Style Guides (розовый `#FF8698` — только заливки с тёмным текстом, акцент `#B0234A`), Nunito, оформление Glimmer, маскот `Mascot.jsx` и капли `MoodBlob.jsx` (план — [DESIGN_V2_PLAN.md](DESIGN_V2_PLAN.md), итог — [RESULT_DESIGN_V2.md](RESULT_DESIGN_V2.md); первая версия по Eva — [DESIGN_EVA.md](DESIGN_EVA.md)). Новые элементы оформлять по нему же. Цвета брать из переменных `index.css` (`--app-*`, тема shadcn), а не вписывать hex в JSX. Правки в `src/components/ui/` помечены комментариями «В проекте: …» — при `shadcn add` не перезаписывать.
- `npx shadcn add …` ставит лишний пакет `cn` и пишет `import { cn } from "cn"`: после добавления заменить импорт на `@/lib/utils` и выполнить `npm uninstall cn`. На вопрос о перезаписи существующих компонентов отвечать «нет» (`'n' | npx shadcn add …`).
- Mock-авторизация (с 22.11.2026, [AUTH_PLAN.md](AUTH_PLAN.md)): пользователи и сессия в localStorage (`ldt:v1:users`, `ldt:v1:session`, `src/storage/usersRepo.js`), экран `/login`, все остальные маршруты под `RequireAuth`. Решения хранятся под `ldt:v1:<userId>:decisions`, `userId` — из `AuthContext`. Ключ `ldt:v1:local:decisions` (записи до входа) не менять и не удалять. Для проверок на 5175 регистрировать тестовые аккаунты «ТЕСТ …» и удалять их ключи после проверки.
- Тесты на этом этапе не пишем.
- Node.js установлен в `C:\Program Files\nodejs`. В PowerShell запускать `npm.cmd` / `npx.cmd` (`npm.ps1` запрещён политикой выполнения). Dev-сервер пользователя: `npm run dev`, порт 5173, конфигурация `vite-dev`. Для проверок — конфигурация `vite-check`, порт 5175, отдельный localStorage. Обе в `.claude/launch.json`.
- `npm run lint`: шесть ожидаемых предупреждений — `only-export-components` в `AuthContext.jsx`, `ui/button.jsx`, `ui/badge.jsx`, `ui/toggle.jsx` и два `set-state-in-effect` в `hooks.js`.
