---
version: alpha
name: Трекер решений — мягкий светлый
description: Спокойный светлый интерфейс для рефлексии в духе iOS — пастельные поверхности, крупные скругления, тени вместо рамок. Образец стиля — Eva Calendar & Daily Planner (App Store), перенесён только визуальный язык.
colors:
  primary: "#4B40E0"          # индиго; белый текст на нём — 6.75:1
  primary-hover: "#3D33C4"
  primary-soft: "#ECE9FF"     # подложка выбранного, активная вкладка, плашки альтернатив
  on-primary: "#FFFFFF"
  bg-warm: "#FFFCF6"          # верх градиента фона страницы
  bg-cool: "#EEF3FF"          # низ градиента фона страницы
  neutral: "#F2F2F7"          # подложка переключателя режима, метка «через N дн»
  surface: "#FFFFFF"          # карточки, диалог, шапка
  surface-muted: "#F2F2F7"    # поля ввода, клетки шкал, вторичные кнопки (на белой карточке #F8F8FB почти не виден)
  on-surface: "#1C1C1E"       # основной текст — 17:1 на белом
  on-surface-muted: "#6E6E73" # подписи, даты — 5.07:1 на белом, 4.54:1 на #F2F2F7
  outline: "#E5E5EA"          # разделители, сетка календаря, ячейка «сегодня»
  info-bg: "#E3EDFF"
  info: "#1F4FA8"             # метка «сегодня» — 6.5:1 на info-bg
  warn-bg: "#FFEAD7"
  warn: "#9A4A00"             # «просрочено», «Пора оценить» — 5.37:1 на warn-bg
  success-bg: "#E5F6EC"
  success: "#1E7A4C"          # ✓ оценка сделана — 4.75:1 на success-bg, 5.33:1 на белом
  error-bg: "#FDECEC"
  error: "#B42318"            # ошибки форм — 5.76:1 на error-bg
  decor-coral: "#F47068"      # только иконки и точки, не текст (2.85:1)
  decor-green: "#59B385"      # только иконки и точки, не текст (2.56:1)
  # Цвет по средней оценке решения — плавный градиент оттенка 0°→130° (src/lib/rating.js); ниже — три опорные точки.
  rating-low-bg: "hsl(0 80% 93%)"     # средняя 1
  rating-low: "hsl(0 70% 24%)"
  rating-mid-bg: "hsl(65 80% 93%)"    # средняя 5,5
  rating-mid: "hsl(65 70% 24%)"
  rating-high-bg: "hsl(130 80% 93%)"  # средняя 10
  rating-high: "hsl(130 70% 24%)"
typography:
  headline-lg:
    fontFamily: system-ui
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.01em
  headline-md:
    fontFamily: system-ui
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
  title:
    fontFamily: system-ui
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.35
  body-md:
    fontFamily: system-ui
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: system-ui
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label-md:
    fontFamily: system-ui
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
  label-caps:
    fontFamily: system-ui
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.08em
  caption:
    fontFamily: system-ui
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.3
  numeric-lg:
    fontFamily: system-ui
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1
    fontFeature: '"tnum"'
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 32px
  card-padding: 20px
  card-gap: 12px
  page-gutter: 16px
  content-max: 1120px
rounded:
  sm: 8px
  md: 12px
  lg: 20px
  full: 9999px
components:
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: 20px
  card-due:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 20px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 36px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 36px
  button-secondary-hover:
    backgroundColor: "{colors.outline}"
  button-secondary-on-page:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 36px
  button-secondary-on-page-hover:
    backgroundColor: "{colors.neutral}"
  button-sm:
    rounded: "{rounded.md}"
    height: 32px
  input:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 12px
  input-error:
    backgroundColor: "{colors.error-bg}"
    textColor: "{colors.on-surface}"
  score-cell:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    size: 40px
  score-cell-on:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  mode-switch:
    backgroundColor: "{colors.neutral}"
    rounded: "{rounded.full}"
    padding: 4px
  mode-switch-on:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"
  badge-today:
    backgroundColor: "{colors.info-bg}"
    textColor: "{colors.info}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  badge-overdue:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.warn}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  badge-upcoming:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  chip-alternative:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
  header:
    backgroundColor: "{colors.surface}"
  header-tab:
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 36px
  header-tab-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary}"
  calendar-day:
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sm}"
  calendar-today:
    backgroundColor: "{colors.outline}"
  card-rated:
    backgroundColor: "{colors.rating-mid-bg}"   # фактический цвет — по средней оценке, от rating-low-bg до rating-high-bg
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 20px
  rating-label:
    textColor: "{colors.rating-mid}"            # тёмный тон того же оттенка, что и фон
    typography: "{typography.body-sm}"
  select-trigger:
    backgroundColor: "{colors.surface}"         # на фоне страницы («Сортировка»); в карточке («Категория», единица повтора) — surface-muted
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 36px
  select-content:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: 4px
  select-item:
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
  select-item-hover:
    backgroundColor: "{colors.neutral}"
  date-field:
    backgroundColor: "{colors.surface-muted}"   # как вторичная кнопка в карточке
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 36px
    width: 152px
  date-popover:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.md}"
  date-day:
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    size: 36px
  date-day-hover:
    backgroundColor: "{colors.neutral}"
  date-day-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  date-day-today:
    backgroundColor: "{colors.outline}"
  date-weekday:
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.caption}"
  accordion-trigger:
    textColor: "{colors.on-surface}"
    typography: "{typography.title}"
  dialog:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  auth-card:                                    # экран входа /login, добавлено 22.11.2026
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 24px
    width: 400px
  auth-title:
    textColor: "{colors.on-surface}"
    typography: "{typography.headline-md}"
  auth-switch:                                  # «Вход | Регистрация» — как mode-switch, сегменты на всю ширину
    backgroundColor: "{colors.neutral}"
    rounded: "{rounded.full}"
    padding: 4px
  header-user:
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.body-sm}"
  header-logout:                                # «Выйти» — вторичная маленькая кнопка; шапка белая, поэтому серая
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 32px
---

# DESIGN.md — Трекер жизненных решений

Целевая дизайн-система по спецификации [design-spec.md](design-spec.md) (формат DESIGN.md, версия `alpha`). Согласована 13.11.2026. Функции, тексты и сценарии задаёт [PRD.md](PRD.md) — этот файл описывает только внешний вид.

**Статус (13.11.2026):** сайт переведён на этот файл полностью (план — [DESIGN_MIGRATION.md](DESIGN_MIGRATION.md), итог — [RESULT_DESIGN.md](RESULT_DESIGN.md)). После перевода, тоже 13.11.2026, по решениям пользователя добавлены:
- вторичные кнопки на фоне страницы — белые с тенью;
- ширина содержимого 1120px;
- цвет решения по средней оценке;
- Select «Сортировка» и Accordion с папками по категориям;
- 15.11.2026 — своё поле даты с календарём вместо браузерного; «Категория» и единица повтора — на Select;
- 22.11.2026 — экран входа /login и имя пользователя с кнопкой «Выйти» в шапке (mock-авторизация).

Все эти изменения уже отражены в разделах ниже. Ручная проверка пользователем на своих данных ещё впереди.

## Overview

Спокойный, светлый и бережный интерфейс для рефлексии — ближе к личному дневнику, чем к рабочему инструменту. Мягкий градиентный фон, белые карточки без рамок, крупные скругления и один сдержанный акцент. Пастельные цвета передают статус, а не украшают.

Образец — iOS-приложение Eva Calendar & Daily Planner. Из него взят только визуальный язык: пастельные поверхности, тени вместо рамок, капсулы, подписи капсом. Размеры элементов — веб-версии сайта (как в текущем shadcn/ui), а не iOS. Тёмной темы нет.

## Colors

- **Основной — индиго (#4B40E0):** главная кнопка формы, выбранное значение шкалы, активная вкладка (текстом на подложке #ECE9FF), фокус, линия графика. Один основной цвет на экран.
- **Фон страницы:** мягкий вертикальный градиент от тёплого кремового (#FFFCF6) вверху к холодному лавандовому (#EEF3FF) внизу, закреплён за окном (не прокручивается).
- **Поверхности:** карточки и диалог белые (#FFFFFF), поля ввода, клетки шкал, вторичные кнопки и подложки — системный серый (#F2F2F7), без видимой рамки.
- **Текст:** основной почти чёрный (#1C1C1E), второстепенный серый (#6E6E73).
- **Статусы — пара «пастельный фон + тёмный текст того же тона»:**
  - «сегодня» — голубой (#E3EDFF / #1F4FA8);
  - «просрочено» и плашка «Пора оценить» — персиковый (#FFEAD7 / #9A4A00);
  - «оценка сделана» ✓ — мятный (#E5F6EC / #1E7A4C);
  - ошибки форм — красный (#FDECEC / #B42318);
  - «через N дн» — серый (#F2F2F7 / #6E6E73).
- **Декоративные коралловый (#F47068) и зелёный (#59B385)** — только иконки и точки, не текст.
- У категорий решений своих цветов нет. Выходные в календаре не выделяются.
- **Цвет по средней оценке решения** (среднее удачности и влияния по всем оценкам, добавлено 13.11.2026): плавный градиент оттенка от красного (0°, оценка 1) через жёлтый (~65°, 5,5) к зелёному (130°, 10). Фон — `hsl(h 80% 93%)`, текст — `hsl(h 70% 24%)` (контраст 5.7–9.9:1; основной текст на этом фоне — от 13.5:1, индиго — от 5.4:1). Им тонируются карточки решений в «Все решения» и события дня в календаре, и метка «Средняя оценка» на странице решения. Без оценок — обычная белая карточка. Цвета считает `src/lib/rating.js` и передаёт переменными `--rating-bg` / `--rating-fg`.

## Typography

Системный шрифт (`system-ui`: SF на Mac и iOS, Segoe UI на Windows, Roboto на Android). Внешние шрифты не подключаются.

- **Заголовок страницы** — 28px, жирный (`headline-lg`).
- **Заголовок секции** («Пора оценить», «Все решения», «История», «Когда оценивать») — 20px, полужирный (`headline-md`).
- **Название в карточке** — 17px, полужирный (`title`).
- **Текст** — 16px (`body-md`); служебный текст, подсказки, поля ввода — 14px (`body-sm`).
- **Кнопки, вкладки, подписи полей** — 14px, средний (`label-md`), как сейчас в shadcn/ui.
- **Подписи групп** в капсуле и ленте («Желаемый результат решения» в списке «поле — значение») — 12px капсом с разрядкой (`label-caps`), цвет второстепенный.
- **Оценки N/10** — табличные цифры; крупно (`numeric-lg`) только там, где значение уже показывается отдельно.

## Layout

- Содержимое по центру, до 1120px (было 960px; изменено 13.11.2026, чтобы на экране оценки шкалы 1–10 помещались в одну строку — сайт рассчитан на ноутбуки), поля по бокам 16px. Шапка во всю ширину окна: «Трекер решений» слева, вкладки справа (PRD, раздел 3).
- Шаг отступов 4px. Между карточками 12px, внутри карточки 20px, между секциями 24–32px.
- Экран оценки — две колонки (форма и капсула с прошлыми оценками), уже 760px — одна колонка.
- Ширина 375px — без горизонтальной прокрутки.

## Elevation & Depth

Глубина передаётся фоном и мягкой тенью, а не рамками.

- **Карточка:** `0 1px 2px rgba(17,24,39,.04), 0 8px 24px rgba(17,24,39,.06)`, без рамки.
- **Вторичная кнопка на фоне страницы:** `0 1px 2px rgba(17,24,39,.06), 0 2px 8px rgba(17,24,39,.06)`; внутри карточек тени нет.
- **Карточка-ссылка при наведении:** тень чуть сильнее, без смены цвета рамки.
- **Шапка:** белая, тонкая линия снизу (#E5E5EA).
- **Диалог:** тень сильнее, фон за ним затемнён.
- Цветного свечения нет.

## Shapes

- Карточки, диалог, плашка «Пора оценить» — 20px.
- Кнопки, поля, клетки шкал — 12px.
- Ячейки календаря и мелкие элементы — 8px.
- Метки срока, плашки альтернатив, вкладки шапки, переключатель режима — капсулы.
- Радиокнопки и чекбоксы — стандартные формы shadcn/ui.

## Components

Все элементы — на компонентах shadcn/ui (PRD, раздел 7). Размеры — веб-версии сайта.

- **Button:** основная — индиго с белым текстом, высота 36px; вторичная внутри карточек и диалога — заливка #F2F2F7 без рамки, при наведении #E5E5EA; вторичная на фоне страницы (вне карточек: «Редактировать», «Отмена» под формами, стрелки календаря) — белая с лёгкой тенью `0 1px 2px rgba(17,24,39,.06), 0 2px 8px rgba(17,24,39,.06)`, при наведении #F2F2F7 (серая на градиенте не видна: 1.00–1.09:1; согласовано 13.11.2026); маленькая — 32px; стрелки календаря — квадратные 36×36.
- **Input / Textarea:** заливка #F2F2F7, рамка прозрачная, высота 36px; фокус — кольцо индиго; ошибка — фон #FDECEC и текст ошибки #B42318.
- **ToggleGroup — шкалы 1–10:** клетки 40×40, промежуток 6px, выбранная — индиго.
- **ToggleGroup — «По датам / Регулярно / Не напоминать»:** сегменты-капсулы на сером (#F2F2F7), выбранный — белый с тенью.
- **RadioGroup, Checkbox:** рамка #6E6E73 (светлая #E5E5EA почти не видна на белом), отмеченное состояние — индиго, у выбранной радиокнопки рамка индиго.
- **Карточка решения с оценками** («Все решения», события дня в календаре) — тонирована цветом средней оценки (см. Colors), подписи — тёмным тоном того же цвета, надпись «Средняя оценка: N,N». На странице решения — метка-капсула «Средняя оценка: N,N» в том же цвете.
- **Card:** белая, 20px скругление, 20px отступ, тень. «Пора оценить» на «Сегодня» — персиковая карточка вместо оранжевой полосы слева; оценки в ленте — белые карточки без цветной полосы.
- **Badge:** метки срока по цветам статусов; плашки альтернатив — #ECE9FF. На персиковой плашке «Пора оценить» метка «просрочено» — на белом фоне (#9A4A00 на белом — 6.26:1), а серые подписи там тёмно-оранжевые #9A4A00 (#6E6E73 на персиковом — 4.35:1, мало).
- **Alert «Пора оценить»** на странице решения — персиковая плашка.
- **Select («Сортировка», «Категория», единица повтора):** кнопка как вторичная кнопка (на фоне страницы белая с лёгкой тенью, в карточке серая), 36px, 12px; меню — белое без рамки, скругление 12px, тень карточки при наведении; пункты 14px, скругление 8px, наведение #F2F2F7, выбранный полужирный с галочкой индиго. Тот же Select — во всех списках: «Категория» в форме решения (кнопка во всю ширину поля, в карточке серая #F2F2F7 как поля ввода, ошибка — фон #FDECEC и красная рамка) и единица повтора «Раз в N …». Браузерных списков (NativeSelect) на сайте нет.
- **Поле даты (DateField: Button + Popover + Calendar), добавлено 15.11.2026:** вместо браузерного календаря.
  - Кнопка «дд.мм.гггг» со значком календаря справа: 152×36px, как вторичная кнопка (в карточке #F2F2F7 без рамки); пустое — «Выберите дату» серым; ошибка — фон #FDECEC и красная рамка.
  - Окно — белое без рамки, скругление 12px, тень карточки при наведении.
  - Сверху списки месяца и года (на #F2F2F7, 8px) и стрелки. Дни недели «пн … вс» 12px серым, неделя с понедельника.
  - Клетки 36×36, скругление 8px, наведение #F2F2F7. Выбранный день — индиго с белым текстом. Сегодня — серая заливка #E5E5EA и полужирное число, как на /calendar. Дни соседних месяцев — серые.
  - Внизу справа — вторичная кнопка «Сегодня».
- **Accordion (папки по категориям в «Все решения»):** без рамок, заголовок папки 17px полужирный, число решений серым через «·», шевронный значок справа; между папками — линия #E5E5EA; внутри — обычные карточки решений.
- **AlertDialog:** белый, 20px, кнопки «Отмена» (вторичная) и «Убрать даты» (основная).
- **Шапка:** вкладки «Сегодня | Календарь» — капсулы, активная — индиго на #ECE9FF. Справа от вкладок, за тонкой вертикальной линией #E5E5EA, — имя пользователя (14px, #6E6E73, длинное обрезается многоточием, email — во всплывающей подсказке) и «Выйти» — маленькая вторичная кнопка 32px; шапка белая, поэтому кнопка серая #F2F2F7, как в карточках. На экране входа в шапке только «Трекер решений». На узком экране вкладки, имя и «Выйти» переносятся под название.
- **Экран входа (/login), добавлено 22.11.2026:** одна белая карточка шириной до 400px по центру окна на градиентном фоне страницы, отступ 24px, скругление 20px, тень карточки.
  - Сверху «Трекер решений» (20px, полужирный) и пояснение 14px серым.
  - Переключатель «Вход | Регистрация» — как переключатель режима: серая подложка-капсула, выбранный сегмент белый с тенью; сегменты делят ширину поровну.
  - Поля — Input с подписями Label (14px, средний), заливка #F2F2F7 без рамки; ошибка — фон #FDECEC, красная рамка и текст #B42318 под полем; общая ошибка («Неверный email или пароль») — тем же красным над кнопкой.
  - Одна основная кнопка индиго на всю ширину карточки («Войти» / «Зарегистрироваться»), во время запроса — полупрозрачная с текстом «Вхожу…» / «Регистрирую…».
  - Ширина 375px — карточка с полями 16px, без горизонтальной прокрутки.
- **Календарь:** сетка с тонкими линиями #E5E5EA; «сегодня» — серая заливка ячейки; выбранный день — обводка индиго. Метки ● ○ ! ✓ остаются символами: ● индиго, ○ серый, ! #9A4A00, ✓ #1E7A4C.
- **График:** линия индиго, стартовая точка полая, точки оценок залитые, подписи 12px серым.

## Do's and Don'ts

- Do: один основной цвет на экране и одна главная кнопка на форме.
- Do: текст статусов — только тёмные тона на пастельном фоне, контраст не ниже 4.5:1.
- Do: сохранять подписи, тексты и порядок полей из PRD.
- Do: размеры элементов веб-версии (кнопки и поля 36px, маленькие кнопки 32px, клетки шкал 40×40).
- Do: цвета в коде брать из переменных `src/index.css` (`--app-*`, тема shadcn), а не вписывать hex в JSX; цвет средней оценки — только через `src/lib/rating.js`.
- Don't: эмодзи в интерфейсе и рекламные шрифты образца.
- Don't: рамки у карточек вместе с тенью.
- Don't: коралловый и светло-зелёный для текста.
- Don't: цвета категорий, красные выходные в календаре, тёмная тема.
- Don't: функции и элементы образца, которых нет в PRD: ИИ-чат, погода, обои, таймер, быстрые «отложить», нижнее меню.
- Don't: кнопки входа через внешние сервисы, иллюстрации и логотипы на экране входа.
- Don't: другие библиотеки компонентов и внешние шрифты без согласования.
