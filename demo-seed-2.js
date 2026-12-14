// Ещё два демо-решения с очень низкой средней оценкой (красные карточки).
// Только дописывает решения с id demo-*; повторный запуск дублей не создаёт.
(() => {
  const K = 'ldt:v1:local:decisions'
  const at = (d, t = '20:00') => new Date(`${d}T${t}:00`).toISOString()
  const r = (id, date, time, item, result, desiredResultMet, fearsMet, wouldDecideAgain, preferredAlternative, score, impact) => ({
    id, createdAt: at(date, time), scheduleItemId: item, result, desiredResultMet, fearsMet, wouldDecideAgain,
    preferredAlternative: wouldDecideAgain === 'no' ? preferredAlternative : null, score, impact,
  })
  const decisions = [
    {
      id: 'demo-crypto', userId: 'local', createdAt: at('2026-01-20', '23:45'), decidedAt: '2026-01-20',
      title: 'Вложить накопления в криптовалюту', category: 'Деньги',
      reasons: 'Быстро приумножить подушку безопасности и накопить на первый взнос по ипотеке.',
      fears: 'Курс упадёт, а деньги понадобятся раньше времени; не разбираюсь в рынке.',
      alternatives: ['Открыть вклад в банке', 'Купить облигации', 'Оставить на накопительном счёте'],
      influencers: 'Видео блогера, знакомый, который «заработал за месяц»', confidence: 8, impact: 6, recurrence: null,
      schedule: [
        { id: 'demo-crypto-s1', dueDate: '2026-01-27', reviewId: 'demo-crypto-r1' },
        { id: 'demo-crypto-s2', dueDate: '2026-02-20', reviewId: 'demo-crypto-r2' },
        { id: 'demo-crypto-s3', dueDate: '2026-04-20', reviewId: 'demo-crypto-r3' },
        { id: 'demo-crypto-s4', dueDate: '2026-07-20', reviewId: 'demo-crypto-r4' },
        { id: 'demo-crypto-s5', dueDate: '2027-01-20' },
      ],
      reviews: [
        r('demo-crypto-r1', '2026-01-27', '22:10', 'demo-crypto-s1', 'За неделю минус 15%. Убеждаю себя, что это просто коррекция.', 'no', 'yes', 'no', 'Открыть вклад в банке', 3, 3),
        r('demo-crypto-r2', '2026-02-21', '00:30', 'demo-crypto-s2', 'Минус 40%. Плохо сплю, проверяю курс каждый час.', 'no', 'yes', 'no', 'Открыть вклад в банке', 2, 2),
        r('demo-crypto-r3', '2026-04-20', '21:00', 'demo-crypto-s3', 'Продала с убытком больше половины. Подушки безопасности больше нет.', 'no', 'yes', 'no', 'Оставить на накопительном счёте', 1, 2),
        r('demo-crypto-r4', '2026-07-21', '19:15', 'demo-crypto-s4', 'Коплю заново. Вывод: не вкладываться в то, чего не понимаю.', 'no', 'yes', 'no', 'Купить облигации', 1, 1),
        r('demo-crypto-r5', '2026-10-05', '20:40', null, 'Вклад за это время дал бы около 10%. Обидно до сих пор.', 'no', 'yes', 'no', 'Открыть вклад в банке', 1, 2),
      ],
    },
    {
      id: 'demo-course', userId: 'local', createdAt: at('2026-04-02', '21:30'), decidedAt: '2026-04-02',
      title: 'Купить дорогой онлайн-курс по таргету', category: 'Учёба',
      reasons: 'Освоить новую профессию за 3 месяца и выйти на подработку.',
      fears: 'Курс окажется пересказом бесплатных видео; не хватит времени.',
      alternatives: ['Учиться по бесплатным материалам', 'Пойти на курс от вуза', 'Не начинать сейчас'],
      influencers: 'Реклама в соцсетях, вебинар с «гарантией трудоустройства»', confidence: 7, impact: 5,
      recurrence: { every: 1, unit: 'month' },
      schedule: [
        { id: 'demo-course-s1', dueDate: '2026-05-02', reviewId: 'demo-course-r1' },
        { id: 'demo-course-s2', dueDate: '2026-06-02', reviewId: 'demo-course-r2' },
        { id: 'demo-course-s3', dueDate: '2026-07-02', reviewId: 'demo-course-r3' },
        { id: 'demo-course-s4', dueDate: '2026-08-02', reviewId: 'demo-course-r4' },
        { id: 'demo-course-s5', dueDate: '2026-09-02', reviewId: 'demo-course-r5' },
        { id: 'demo-course-s6', dueDate: '2026-12-02' },
      ],
      reviews: [
        r('demo-course-r1', '2026-05-02', '20:20', 'demo-course-s1', 'Половина уроков — записи вебинаров трёхлетней давности. Кураторы отвечают через неделю.', 'no', 'yes', 'no', 'Учиться по бесплатным материалам', 3, 2),
        r('demo-course-r2', '2026-06-03', '21:45', 'demo-course-s2', 'Бросила домашки — нет времени после работы. Чувствую вину за потраченные деньги.', 'no', 'yes', 'no', 'Не начинать сейчас', 2, 2),
        r('demo-course-r3', '2026-07-02', '19:50', 'demo-course-s3', 'Попыталась вернуть деньги — отказали, сославшись на договор оферты.', 'no', 'yes', 'no', 'Пойти на курс от вуза', 1, 3),
        r('demo-course-r4', '2026-08-02', '22:05', 'demo-course-s4', '«Трудоустройство» оказалось списком вакансий из открытых источников.', 'no', 'yes', 'no', 'Учиться по бесплатным материалам', 1, 1),
        r('demo-course-r5', '2026-09-02', '20:10', 'demo-course-s5', 'Курс закончился. Почти ничему не научилась, к таргету больше не тянет.', 'no', 'yes', 'no', 'Не начинать сейчас', 1, 1),
      ],
    },
  ]
  let data = { schemaVersion: 1, decisions: [] }
  const raw = localStorage.getItem(K)
  if (raw) data = JSON.parse(raw)
  if (!Array.isArray(data.decisions)) throw new Error('Неожиданный формат хранилища — ничего не меняю')
  const before = data.decisions.length
  const have = new Set(data.decisions.map((d) => d.id))
  const added = decisions.filter((d) => !have.has(d.id))
  data.decisions = [...data.decisions, ...added]
  localStorage.setItem(K, JSON.stringify(data))
  return { before, added: added.map((d) => d.title), after: data.decisions.length }
})()
