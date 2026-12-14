---
version: alpha
name: Трекер решений — нежный пастельный с маскотом
description: Тёплый мягкий интерфейс для рефлексии — пастельная палитра Style Guides на белом фоне, оформление в духе приложения Glimmer (крупные скругления, таблетки, много воздуха), маскот-облачко и капли с лицами. Образцы — папка референсы_v2.
colors:
  primary: "#FF8698"          # розовый палитры — только заливки (кнопки, выбранная клетка); текст на нём #121211 — 8.1:1
  primary-hover: "#FF6F85"    # тёмный текст — 7.0:1
  on-primary: "#121211"
  accent: "#B0234A"           # тёмно-розовый для текста и линий: ссылки, активная вкладка, радиокнопки, чекбоксы, фокус — 6.6:1 на белом
  primary-soft: "#FFE1E3"     # активная вкладка, плашки альтернатив, выбранный вариант, выбранный день; #B0234A на нём — 5.4:1
  chart: "#E0526F"            # линия и точки графика — 3.75:1 к белому (графика)
  background: "#FFFFFF"       # фон страницы — белый (градиент и шары убраны 22.11.2026 по решению пользователя)
  neutral: "#F5F2F7"          # подложка переключателей, метка «через 7 дней», наведение
  surface: "#FFFFFF"          # карточки, шапка, диалог, меню
  surface-muted: "#F5F2F7"    # поля ввода, клетки шкал, вторичные кнопки в карточках, таблетки вариантов
  on-surface: "#121211"       # основной текст — 18.7:1 на белом
  on-surface-muted: "#5F5F5F" # подписи — 6.4:1 на белом, 5.75:1 на #F5F2F7
  outline: "#ECE6EE"          # разделители, «сегодня» в календаре
  info-bg: "#DDF2F6"
  info: "#1F5F70"             # «сегодня» — 6.2:1
  warn-bg: "#FFE4D3"
  warn: "#9A3F00"             # «Пора оценить», «просрочено 3 дня» — 5.6:1
  success-bg: "#E6F4DC"
  success: "#2F6B1F"          # ✓ оценка сделана — 5.7:1
  error-bg: "#FDECEC"
  error: "#B42318"            # ошибки форм — 5.8:1 (остаётся красным, чтобы не путать с розовым выбором)
  # Палитра Style Guides — декоративные заливки (капли, маскот, книга маскота). Не для текста.
  deco-pink: "#FF8698"
  deco-yellow: "#FFF6A4"
  deco-green: "#D2EBBF"
  deco-blue: "#BCE7F0"
  deco-purple: "#8C86FF"
  deco-lilac: "#E3DEFA"       # капля без оценок
  # Цвет по средней оценке — три опорные точки, между ними плавно (src/lib/rating.js).
  rating-low-bg: "#FFD3DA"    # средняя 1
  rating-low: "#9E1F42"
  rating-low-blob: "#FF8698"
  rating-mid-bg: "#FFF6A4"    # средняя 5,5
  rating-mid: "#6B5A00"
  rating-mid-blob: "#FFE066"
  rating-high-bg: "#D2EBBF"   # средняя 10
  rating-high: "#2F6B1F"
  rating-high-blob: "#9FD47F"
typography:
  headline-lg:
    fontFamily: Nunito
    fontSize: 32px
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Nunito
    fontSize: 22px
    fontWeight: 750
    lineHeight: 1.3
  title:
    fontFamily: Nunito
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.35
  body-md:
    fontFamily: Nunito
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Nunito
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label-md:
    fontFamily: Nunito
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
  label-caps:
    fontFamily: Nunito
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.08em
  caption:
    fontFamily: Nunito
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.3
  numeric-lg:
    fontFamily: Nunito
    fontSize: 32px
    fontWeight: 800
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
  section-gap: 32px
  page-gutter: 16px
  content-max: 1120px
rounded:
  sm: 10px
  md: 14px
  lg: 24px
  full: 9999px
components:
  card:
    backgroundColor: "{colors.surface}"        # на белом фоне карточку отделяет тень
    rounded: "{rounded.lg}"
    padding: 20px
  card-due:
    backgroundColor: "{colors.warn-bg}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 20px
  card-rated:
    backgroundColor: "{colors.rating-mid-bg}"  # фактический — по средней оценке, от rating-low-bg до rating-high-bg
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 20px
  rating-label:
    textColor: "{colors.rating-mid}"           # тёмный тон того же цвета, что и фон
    typography: "{typography.body-md}"
  rating-block:
    backgroundColor: "{colors.rating-mid-bg}"
    rounded: "{rounded.lg}"
    padding: 12px
  rating-block-value:
    textColor: "{colors.on-surface}"
    typography: "{typography.numeric-lg}"
  mood-blob:
    backgroundColor: "{colors.rating-mid-blob}"  # по средней оценке; без оценок — deco-lilac
    textColor: "{colors.on-surface}"             # черты лица
    size: 44px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 36px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 36px
  button-secondary-hover:
    backgroundColor: "{colors.outline}"
  button-secondary-on-page:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 36px
  button-secondary-on-page-hover:
    backgroundColor: "{colors.neutral}"
  button-sm:
    rounded: "{rounded.full}"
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
    rounded: "{rounded.full}"
    size: 40px
  score-cell-on:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"            # плюс обводка 2px accent
  choice-pill:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
    padding: 9px
  choice-pill-on:
    backgroundColor: "{colors.primary-soft}"    # плюс обводка 1.5px accent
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
    backgroundColor: "{colors.surface}"         # тонкая линия снизу outline
  header-tab:
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 36px
  header-tab-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.accent}"
  header-user:
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.body-sm}"
  header-logout:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 32px
  calendar-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  calendar-day:
    textColor: "{colors.on-surface}"
    rounded: "{rounded.full}"                   # число в кружке 32px; ячейка — 16px
    size: 32px
  calendar-today:
    backgroundColor: "{colors.outline}"
  calendar-selected:
    backgroundColor: "{colors.primary-soft}"    # плюс обводка 1.5px accent
  select-trigger:
    backgroundColor: "{colors.surface}"         # на фоне страницы («Сортировка»); в карточке — surface-muted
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
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.full}"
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
  date-day-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  date-day-today:
    backgroundColor: "{colors.outline}"
  accordion-trigger:
    textColor: "{colors.on-surface}"
    typography: "{typography.title}"
  dialog:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: 24px
  auth-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 28px
    width: 420px
  auth-title:
    textColor: "{colors.on-surface}"
    fontSize: 26px
    fontWeight: 800
  mascot:
    backgroundColor: "{colors.deco-pink}"       # тело-облачко; контур рук и ног — on-surface
    width: 84px
---

# DESIGN.md — Трекер жизненных решений

Целевая дизайн-система по спецификации [design-spec.md](design-spec.md) (формат DESIGN.md, версия `alpha`). Функции, тексты и сценарии задаёт [PRD.md](PRD.md) — этот файл описывает только внешний вид.

**Статус (23.11.2026, итоговая сдача ИДЗ1):** вторая версия, сайт полностью на ней; 22.11.2026 по решению пользователя фон страницы сделан белым (градиент и шары убраны). Сверено с сайтом и кодом 23.11.2026. Источники образцов — [REFERENCE_COMPARISON.md](REFERENCE_COMPARISON.md), раздел «Источники образцов».
- Сайт переведён на неё по плану [DESIGN_V2_PLAN.md](DESIGN_V2_PLAN.md); итог — [RESULT_DESIGN_V2.md](RESULT_DESIGN_V2.md).
- Первая версия (образец Eva, 13–22.11.2026) сохранена в [DESIGN_EVA.md](DESIGN_EVA.md).
- Разбор новых образцов — [REFERENCE_COMPARISON_V2.md](REFERENCE_COMPARISON_V2.md).
- Пользователь проверил сайт на своих данных (вход на 5173, 22.11.2026).

## Overview

Тёплый, мягкий и немного игривый интерфейс для рефлексии. Записывать и пересматривать решения должно быть не страшно, а приятно.

Три образца (папка `референсы_v2`):
- **палитра и гайд Style Guides** — пастельные розовый, жёлтый, зелёный, голубой и сиреневый; шрифт Nunito; капли с лицами;
- **оформление приложения Glimmer** — карточки с крупным скруглением, кнопки и варианты ответа — таблетки, много воздуха. Градиентный фон с шарами света Glimmer не переносим: по решению пользователя фон белый;
- **маскот-облачко** — розовый персонаж с линейными руками и ногами. На сайте свой персонаж в этом стиле, а не копия иллюстраций.

Размеры — веб-версии для ноутбука; мобильная раскладка образцов (нижнее меню, сетка в 4 колонки) не переносится. Тёмной темы нет.

## Colors

- **Розовый `#FF8698` — главный цвет, но только как заливка:**
  - основные кнопки, выбранная клетка шкалы, выбранный день в поле даты;
  - текст на нём всегда тёмный `#121211` (8,1:1);
  - белый текст на розовом не используется (2,3:1).
- **Тёмно-розовый `#B0234A` — для текста и тонких линий:** ссылки, активная вкладка, точка радиокнопки, отмеченный чекбокс, фокус, галочка в меню, обводка выбранного.
- **Мягкий розовый `#FFE1E3`:** подложка активной вкладки, плашек альтернатив, выбранного варианта и выбранного дня в календаре.
- **Фон страницы — белый** `#FFFFFF`. Градиент и размытые шары, которые были в первом варианте второй версии, убраны по решению пользователя (22.11.2026): цвет дают кнопки, статусы, карточки по оценке, капли и маскот.
- **Поверхности:**
  - карточки белые; на белом фоне их отделяет мягкая тень;
  - тонированные карточки (оценка, «Пора оценить») — в своих пастельных цветах;
  - поля, клетки шкал, таблетки вариантов, вторичные кнопки в карточках — `#F5F2F7` без рамки.
- **Текст:** основной `#121211`, второстепенный `#5F5F5F`.
- **Статусы — пастельный фон и тёмный текст того же тона:**
  - «сегодня» — голубой `#DDF2F6 / #1F5F70`;
  - «Пора оценить» и «просрочено 3 дня» — персиковый `#FFE4D3 / #9A3F00`;
  - ✓ — зелёный `#E6F4DC / #2F6B1F`;
  - «через 7 дней» — серый;
  - ошибки — красный `#FDECEC / #B42318`. Ошибки не розовые, чтобы их не путали с выбранным.
- **Цвет по средней оценке решения** (среднее удачности и влияния по всем оценкам):
  - плавно через три точки палитры: розовый (1) → жёлтый (5,5) → зелёный (10);
  - фон карточки — `#FFD3DA → #FFF6A4 → #D2EBBF`;
  - подписи — `#9E1F42 → #6B5A00 → #2F6B1F` (не ниже 5:1); основной текст `#121211` — от 13,9:1;
  - заливка капли с лицом — `#FF8698 → #FFE066 → #9FD47F`;
  - цвета считает `src/lib/rating.js` и передаёт переменными `--rating-bg`, `--rating-fg`, `--rating-blob`;
  - без оценок карточка белая, капля сиреневая `#E3DEFA`.
- **Декоративные цвета палитры** (`#FF8698`, `#FFF6A4`, `#D2EBBF`, `#BCE7F0`, `#8C86FF`) — только заливки: капли, маскот, книга маскота. Как цвет текста не используются.
- **Линия графика** — `#E0526F` (3,75:1 к белому, норма для графики — 3:1).
- У категорий своих цветов нет. Выходные в календаре не выделяются.

## Typography

**Шрифт — Nunito** (округлый гротеск, есть кириллица), локальный пакет `@fontsource-variable/nunito`; запасной — `system-ui`. Внешние сервисы шрифтов не подключаются.

- **Заголовок страницы** — 32px, 800 (`headline-lg`).
- **Заголовок секции** — 22px, 750 (`headline-md`).
- **Название в карточке** — 17px, 700 (`title`).
- **Текст** — 16px; служебный текст и поля — 14px.
- **Кнопки и вкладки** — 14–15px, полужирные.
- **Подписи групп** в капсуле и ленте, дни недели в календаре, «СРЕДНЯЯ ОЦЕНКА» — 12px капсом с разрядкой (`label-caps`).
- **Крупные числа** — средняя оценка на странице решения, 32px, 800, табличные цифры (`numeric-lg`).

## Layout

- Содержимое по центру, до 1120px, поля 16px.
- Шапка во всю ширину: «Трекер решений» слева, вкладки, имя и «Выйти» справа.
- Шаг отступов 4px. Между карточками 12px, внутри карточки 20px, между секциями 32px.
- Внизу страницы оставлено 140px, чтобы маскот не закрывал последние строки.
- Экран оценки — две колонки; уже 760px — одна.
- **Ширина 375px:** без горизонтальной прокрутки. Шапка в три строки с отступом 8px: название, вкладки, имя и «Выйти» без разделительной черты.

## Elevation & Depth

Глубина — мягкими тёплыми тенями, без рамок. На белом фоне тень — единственное, что отделяет белую карточку, поэтому она чуть заметнее, чем на градиенте.

- **Карточка:** `0 1px 3px rgba(80,40,90,.07), 0 8px 24px rgba(80,40,90,.08)`; при наведении на карточку-ссылку — `0 2px 6px rgba(80,40,90,.09), 0 14px 36px rgba(80,40,90,.13)`.
- **Вторичная кнопка на фоне страницы** — белая с тенью `0 1px 2px rgba(80,40,90,.05), 0 4px 12px rgba(80,40,90,.07)`; в карточках, в шапке и в диалоге — серая без тени.
- **Шапка** — белая, тонкая линия снизу `#ECE6EE`.
- **Маскот** — лёгкая тень под ним.
- **Диалог** — тень сильнее, фон затемнён.

## Shapes

- **Таблетки** (полностью скруглённые): все кнопки, вкладки, переключатели режима и входа, варианты «Да / Нет» и альтернатив, метки, плашки альтернатив, поле даты.
- **Карточки, график, диалог, блок средней оценки** — 24px.
- **Поля ввода и списки Select** — 14px. Пункты меню — 10px.
- **Клетки шкал 1–10** — круги 40px. Число дня в календаре — круг 32px, ячейка — 16px.
- **Капли с лицами** — органичная форма без контура.

## Components

Все элементы управления — на компонентах shadcn/ui (PRD, раздел 7). Свои — маскот и капли (SVG).

- **Button:**
  - основная — розовая `#FF8698`, тёмный текст, таблетка 36px, при наведении `#FF6F85`;
  - вторичная — `#F5F2F7` в карточках и белая с тенью на фоне страницы;
  - маленькая — 32px.
- **Input / Textarea:** заливка `#F5F2F7`, без рамки, 14px; фокус — кольцо `#B0234A`; ошибка — розоватый фон `#FDECEC`, красная рамка и текст `#B42318`.
- **Шкалы 1–10 (ToggleGroup):** круги 40px; выбранный — розовый с тёмным полужирным числом и обводкой 2px `#B0234A`. Выбор виден не только по цвету.
- **«Да / Нет» и выбор альтернативы (RadioGroup)** — таблетки, как ответы в Glimmer:
  - заливка `#F5F2F7`, радиокнопка внутри;
  - выбранная — `#FFE1E3` с обводкой 1,5px `#B0234A`;
  - щелчок по любой части таблетки выбирает вариант;
  - при ошибке — красная обводка.
- **Checkbox:** рамка `#5F5F5F`; отмеченный — `#B0234A` с белой галочкой.
- **Переключатели «По датам / Регулярно / Не напоминать» и «Вход / Регистрация»** — сегменты-таблетки на `#F5F2F7`, выбранный — белый с тенью.
- **Card:**
  - белая, 24px, мягкая тень;
  - «Пора оценить» — персиковая;
  - карточки решений с оценками — в цвете средней оценки.
- **Карточка решения в «Все решения»:** слева капля с лицом 44px (цвет и выражение — по средней оценке), рядом название и подпись; справа «Средняя оценка», «Последняя оценка», «Следующая».
- **Блок средней оценки на странице решения:**
  - скруглённая плашка в цвете оценки;
  - внутри капля 52px, подпись «СРЕДНЯЯ ОЦЕНКА» капсом тёмным тоном цвета и число «7,6» 32px с «из 10».
- **Капля с лицом (MoodBlob):** украшение, скрыта от экранных читалок (смысл передают текст и число рядом). Лицо по средней оценке:
  - ниже 4 — грустное (точки-глаза, брови домиком, рот дугой вниз);
  - от 4 до 7 — ровное (точки-глаза, прямой рот);
  - от 7 — улыбка (глаза-дуги, улыбка, белые щёчки);
  - без оценок — сонное (закрытые глаза).
- **Пустые состояния:**
  - «Здесь пока нет решений.» — розовая улыбающаяся капля 72px над текстом;
  - «На сегодня оценок нет.» — жёлтая улыбающаяся капля 36px слева от текста;
  - «В этот день событий нет.» — сиреневая сонная капля 36px.
- **Badge:** метки срока по цветам статусов, текст полностью, слово «день / дня / дней» согласуется с числом: «сегодня», «просрочено 3 дня», «через 7 дней»; плашки альтернатив — `#FFE1E3`. На персиковой плашке метка «просрочено» — на белом, подписи — `#9A3F00`.
- **Select:** кнопка как вторичная, 14px; меню белое без рамки; выбранный пункт полужирный с галочкой `#B0234A`.
- **Поле даты (DateField):**
  - кнопка-таблетка «дд.мм.гггг» со значком;
  - в окне календаря выбранный день — розовый с тёмным числом, сегодня — `#ECE6EE`.
- **Accordion:** папки категорий, заголовок 17px, между папками линия `#ECE6EE`.
- **AlertDialog:** белый, 24px, кнопки «Отмена» (вторичная) и «Убрать даты» (основная).
- **Шапка:**
  - белая;
  - вкладки-таблетки, активная — `#B0234A` на `#FFE1E3`;
  - справа за вертикальной чертой — имя `#5F5F5F` (email во всплывающей подсказке) и «Выйти» — маленькая серая таблетка;
  - на /login — только название.
- **Календарь (/calendar):**
  - сетка месяца в одной белой карточке, дни без рамок и плиток;
  - дни недели — 12px капсом;
  - число — в кружке 32px, «сегодня» — серый кружок и жирное число;
  - выбранный день — ячейка `#FFE1E3` с обводкой `#B0234A`, наведение — `#F5F2F7`;
  - метки под числом: ● `#B0234A`, ○ серый, ! `#9A3F00`, ✓ `#2F6B1F`.
- **График:** линия и точки `#E0526F`, стартовая точка полая, подписи 12px серым, карточка 24px.
- **Экран входа (/login):**
  - белая карточка до 420px по центру на белом фоне, внутренний отступ 28px; в шапке только «Трекер решений»;
  - заголовок «Трекер решений» 26px, 800; под ним серая подсказка — «Войдите, чтобы увидеть свои решения.» или «Создайте аккаунт — ваши решения будут видны только вам.»;
  - переключатель «Вход | Регистрация» во всю ширину — сегменты-таблетки, как «По датам / Регулярно / Не напоминать»;
  - поля — как Input (заливка `#F5F2F7`, без рамки); ошибка поля — красная рамка и текст `#B42318` под полем; общая ошибка «Неверный email или пароль» — красным над кнопкой;
  - основная розовая кнопка во всю ширину; пока идёт запрос — неактивна, «Вхожу…» / «Регистрирую…»;
  - под кнопкой по центру серая подсказка (`.hint`, 0.9rem, отступ 16px): «Учебный вход: аккаунт и записи хранятся только в этом браузере. Не используйте настоящий пароль.» (с 14.12.2026, ИДЗ2);
  - маскот тоже ходит внизу.
- **Маскот (Mascot)** — розовое облачко `#FF8698` с волнистым краем, без контура. Только украшение: не кнопка, не подсказка, на клики не реагирует.
  - **Внешность:**
    - глаза — белые овалы с контуром и зрачками, моргают;
    - рот — дуга;
    - руки — тонкие линии `#121211`, ноги — белые с контуром.
  - **Размер и место:** 84px; идёт вдоль нижнего края окна со скоростью около 70px/с, раскачивая руками и ногами; при смене направления разворачивается.
  - **Позы:**
    - каждые 6–11 секунд останавливается и меняет позу: стоит, машет, пьёт из чашки (рот «о», пар), читает голубую книжку (смотрит вниз), держит сердечко `#E0526F`;
    - при смене страницы машет.
  - **Доступность и поведение:**
    - сквозь маскота можно щёлкать, читалки его пропускают;
    - лежит ниже меню, календаря выбора даты и диалогов;
    - в фоновой вкладке новые прогулки не начинаются;
    - при «уменьшить движение» в системе стоит справа внизу без анимаций;
    - в окнах уже 900px скрыт.

## Do's and Don'ts

- Do: розовый — заливка с тёмным текстом; цветной текст — только тёмными тонами (`#B0234A`, `#9A3F00`, `#1F5F70`, `#2F6B1F`), контраст не ниже 4.5:1.
- Do: выбранное отмечать не только цветом — обводкой, жирностью или значком.
- Do: одна главная (розовая) кнопка на форме.
- Do: сохранять подписи, тексты и порядок полей из PRD.
- Do: цвета в коде брать из переменных `src/index.css` (`--app-*`, тема shadcn), а не вписывать hex в JSX; цвет средней оценки — только через `src/lib/rating.js`. Исключение — цвет контура в SVG маскота и капель (`#121211`, как `on-surface`).
- Do: маскот и капли — свои SVG в стиле образцов, без чужих иллюстраций.
- Do: фон страницы белый; цвет — в элементах, а не в фоне.
- Don't: белый текст на цветах палитры; пастельные цвета как цвет текста.
- Don't: ошибки розовым — только красным.
- Don't: функции у маскота (подсказки, клики, сообщения) и больше одного маскота на экране.
- Don't: эмодзи — лица рисуются в SVG.
- Don't: градиентный или цветной фон страницы, размытые шары; тёмная тема, цвета категорий, нижнее меню и мобильная сетка образцов.
- Don't: функции Glimmer, которых нет в PRD: медитации, аудиоплеер, чат с ИИ, серии дней, премиум.
- Don't: другие библиотеки компонентов и шрифты из внешних сервисов.
