(() => {
  const K = 'ldt:v1:local:decisions'
  const at = (d, t = '19:30') => new Date(`${d}T${t}:00`).toISOString()
  // r(id, date, time, scheduleItemId, result, desired, fears, again, alt, score, impact)
  const r = (id, date, time, item, result, desiredResultMet, fearsMet, wouldDecideAgain, preferredAlternative, score, impact) => ({
    id, createdAt: at(date, time), scheduleItemId: item, result, desiredResultMet, fearsMet, wouldDecideAgain,
    preferredAlternative: wouldDecideAgain === 'no' ? preferredAlternative : null, score, impact,
  })
  const decisions = [
    {
      id: 'demo-job', userId: 'local', createdAt: at('2025-11-10', '21:10'), decidedAt: '2025-11-10',
      title: 'Перейти из агентства в продуктовую компанию', category: 'Работа и карьера',
      reasons: 'Работать над одним продуктом долго, видеть, как решения влияют на пользователей, расти как UX-дизайнер.',
      fears: 'Станет скучно на одном проекте; потеряю в зарплате на испытательном сроке; не вольюсь в большую команду.',
      alternatives: ['Остаться в агентстве и попросить повышение', 'Уйти во фриланс', 'Подождать до весны'],
      influencers: 'Бывший тимлид, разговоры с подругой из этой компании', confidence: 6, impact: 8, recurrence: null,
      schedule: [
        { id: 'demo-job-s1', dueDate: '2025-11-17', reviewId: 'demo-job-r1' },
        { id: 'demo-job-s2', dueDate: '2025-12-10', reviewId: 'demo-job-r2' },
        { id: 'demo-job-s3', dueDate: '2026-02-10', reviewId: 'demo-job-r3' },
        { id: 'demo-job-s4', dueDate: '2026-05-10', reviewId: 'demo-job-r4' },
        { id: 'demo-job-s5', dueDate: '2026-11-10', reviewId: 'demo-job-r5' },
        { id: 'demo-job-s6', dueDate: '2027-05-10' },
      ],
      reviews: [
        r('demo-job-r1', '2025-11-17', '20:05', 'demo-job-s1', 'Первая неделя — много созвонов и онбординга, пока ничего не делала руками. Немного тревожно.', 'no', 'yes', 'yes', null, 5, 8),
        r('demo-job-r2', '2025-12-11', '21:40', 'demo-job-s2', 'Сдала первый редизайн экрана оплаты, команда приняла хорошо. Зарплата пока ниже, но терпимо.', 'yes', 'yes', 'yes', null, 6, 7),
        r('demo-job-r3', '2026-02-10', '19:15', 'demo-job-s3', 'Прошла испытательный срок, подняли зарплату до прежнего уровня. Появились свои метрики.', 'yes', 'no', 'yes', null, 7, 8),
        r('demo-job-r4', '2026-05-12', '22:00', 'demo-job-s4', 'Провела первое исследование с пользователями сама. Чувствую, что выросла сильнее, чем за год в агентстве.', 'yes', 'no', 'yes', null, 8, 9),
        r('demo-job-r5', '2026-11-10', '18:30', 'demo-job-s5', 'Год в компании. Скучно не стало, веду отдельное направление. Решение точно было правильным.', 'yes', 'no', 'yes', null, 9, 9),
      ],
    },
    {
      id: 'demo-move', userId: 'local', createdAt: at('2025-08-01', '23:20'), decidedAt: '2025-08-01',
      title: 'Переехать в Санкт-Петербург', category: 'Жильё и переезд',
      reasons: 'Жить в городе, который люблю, ближе к друзьям и к офису; больше выставок и событий.',
      fears: 'Дорогая аренда, сырая погода и меньше солнца, буду скучать по семье.',
      alternatives: ['Остаться в Нижнем Новгороде', 'Переехать в Москву', 'Снимать квартиру в пригороде'],
      influencers: 'Друзья из Питера, мама (была против)', confidence: 7, impact: 9,
      recurrence: { every: 3, unit: 'month' },
      schedule: [
        { id: 'demo-move-s1', dueDate: '2025-11-01', reviewId: 'demo-move-r1' },
        { id: 'demo-move-s2', dueDate: '2026-02-01', reviewId: 'demo-move-r2' },
        { id: 'demo-move-s3', dueDate: '2026-05-01', reviewId: 'demo-move-r3' },
        { id: 'demo-move-s4', dueDate: '2026-08-01', reviewId: 'demo-move-r4' },
        { id: 'demo-move-s5', dueDate: '2026-11-01', reviewId: 'demo-move-r5' },
        { id: 'demo-move-s6', dueDate: '2027-02-01' },
      ],
      reviews: [
        r('demo-move-r1', '2025-11-02', '12:10', 'demo-move-s1', 'Нашла квартиру только с третьей попытки, аренда съедает треть зарплаты. Город нравится.', 'yes', 'yes', 'yes', null, 6, 9),
        r('demo-move-r2', '2026-02-01', '17:45', 'demo-move-s2', 'Зима тяжёлая: темно, почти не выхожу из дома. Очень скучаю по семье.', 'no', 'yes', 'no', 'Снимать квартиру в пригороде', 3, 8),
        r('demo-move-r3', '2026-05-03', '11:30', 'demo-move-s3', 'Весной всё ожило: белые ночи, прогулки, появились новые знакомые.', 'yes', 'no', 'yes', null, 7, 8),
        r('demo-move-r4', '2026-08-02', '20:00', 'demo-move-s4', 'Год в Питере. Привыкла к погоде, нашла свою компанию. Семья приезжала в гости.', 'yes', 'no', 'yes', null, 8, 7),
        r('demo-move-r5', '2026-11-01', '19:20', 'demo-move-s5', 'Снова темнеет рано, но уже знаю, как это пережить: спорт, лампа, планы на выходные.', 'yes', 'yes', 'yes', null, 7, 7),
      ],
    },
    {
      id: 'demo-car', userId: 'local', createdAt: at('2026-03-15', '22:40'), decidedAt: '2026-03-15',
      title: 'Взять кредит на машину', category: 'Деньги',
      reasons: 'Не тратить по три часа в день на дорогу, ездить к родителям по выходным.',
      fears: 'Платёж больше трети дохода, расходы на страховку и ремонт, пробки съедят всю экономию времени.',
      alternatives: ['Копить ещё год и купить без кредита', 'Пользоваться каршерингом', 'Купить подержанную подешевле'],
      influencers: 'Папа, менеджер в автосалоне', confidence: 7, impact: 7, recurrence: null,
      schedule: [
        { id: 'demo-car-s1', dueDate: '2026-03-22', reviewId: 'demo-car-r1' },
        { id: 'demo-car-s2', dueDate: '2026-04-15', reviewId: 'demo-car-r2' },
        { id: 'demo-car-s3', dueDate: '2026-06-15', reviewId: 'demo-car-r3' },
        { id: 'demo-car-s4', dueDate: '2026-09-15', reviewId: 'demo-car-r4' },
        { id: 'demo-car-s5', dueDate: '2026-11-12' },
        { id: 'demo-car-s6', dueDate: '2027-03-15' },
      ],
      reviews: [
        r('demo-car-r1', '2026-03-22', '21:00', 'demo-car-s1', 'Первая неделя — восторг, дорога до работы 40 минут вместо полутора часов.', 'yes', 'no', 'yes', null, 7, 6),
        r('demo-car-r2', '2026-04-16', '22:15', 'demo-car-s2', 'Пришёл первый платёж и страховка. Сумма ощутимая, урезала кафе и одежду.', 'yes', 'yes', 'yes', null, 5, 6),
        r('demo-car-r3', '2026-06-15', '20:30', 'demo-car-s3', 'Летом пробки, а парковка у офиса платная. Выигрыш во времени почти пропал.', 'no', 'yes', 'no', 'Пользоваться каршерингом', 4, 6),
        r('demo-car-r4', '2026-09-16', '23:05', 'demo-car-s4', 'Первая поломка — 40 тысяч. Чувствую, что машина держит меня в финансовых тисках.', 'no', 'yes', 'no', 'Копить ещё год и купить без кредита', 2, 5),
        r('demo-car-r5', '2026-10-20', '19:40', null, 'Съездила к родителям на машине — это было приятно. Но кредит всё равно давит.', 'no', 'yes', 'no', 'Купить подержанную подешевле', 3, 5),
      ],
    },
    {
      id: 'demo-gym', userId: 'local', createdAt: at('2026-06-01', '08:15'), decidedAt: '2026-06-01',
      title: 'Ходить в спортзал три раза в неделю', category: 'Здоровье',
      reasons: 'Перестанет болеть спина от сидячей работы, будет больше энергии, лучше сон.',
      fears: 'Брошу через месяц, абонемент пропадёт; не будет времени после работы.',
      alternatives: ['Заниматься дома по видео', 'Бегать по утрам', 'Ходить на йогу раз в неделю'],
      influencers: 'Врач после осмотра, коллега, которая ходит в этот зал', confidence: 5, impact: 6,
      recurrence: { every: 1, unit: 'month' },
      schedule: [
        { id: 'demo-gym-s1', dueDate: '2026-07-01', reviewId: 'demo-gym-r1' },
        { id: 'demo-gym-s2', dueDate: '2026-08-01', reviewId: 'demo-gym-r2' },
        { id: 'demo-gym-s3', dueDate: '2026-09-01', reviewId: 'demo-gym-r3' },
        { id: 'demo-gym-s4', dueDate: '2026-10-01', reviewId: 'demo-gym-r4' },
        { id: 'demo-gym-s5', dueDate: '2026-11-01', reviewId: 'demo-gym-r5' },
        { id: 'demo-gym-s6', dueDate: '2026-12-01' },
      ],
      reviews: [
        r('demo-gym-r1', '2026-07-01', '21:30', 'demo-gym-s1', 'Пропустила половину тренировок из-за дедлайнов, но спина уже болит меньше.', 'no', 'yes', 'yes', null, 5, 5),
        r('demo-gym-r2', '2026-08-02', '10:00', 'demo-gym-s2', 'Нашла тренера, хожу по утрам до работы — так получается стабильно.', 'yes', 'no', 'yes', null, 7, 6),
        r('demo-gym-r3', '2026-09-01', '20:45', 'demo-gym-s3', 'Ни одного пропуска за месяц. Сплю лучше, вечером больше сил.', 'yes', 'no', 'yes', null, 8, 7),
        r('demo-gym-r4', '2026-10-01', '21:10', 'demo-gym-s4', 'Подняла рабочие веса, втянула в зал подругу. Тренировки стали привычкой.', 'yes', 'no', 'yes', null, 9, 8),
        r('demo-gym-r5', '2026-11-02', '09:20', 'demo-gym-s5', 'Простудилась и неделю не ходила, но вернулась без усилий. Спина не болит с сентября.', 'yes', 'no', 'yes', null, 8, 8),
      ],
    },
    {
      id: 'demo-master', userId: 'local', createdAt: at('2026-08-20', '18:00'), decidedAt: '2026-08-20',
      title: 'Поступить в магистратуру по UX-дизайну', category: 'Учёба',
      reasons: 'Систематизировать знания, получить диплом для работы за рубежом, найти единомышленников.',
      fears: 'Не потяну учёбу вместе с работой, программа окажется устаревшей, выгорю.',
      alternatives: ['Пройти онлайн-курсы', 'Учиться самой по книгам', 'Отложить на год'],
      influencers: 'Научный руководитель с бакалавриата, однокурсница', confidence: 8, impact: 9, recurrence: null,
      schedule: [],
      reviews: [
        r('demo-master-r1', '2026-09-05', '22:30', null, 'Первая неделя пар — интересно, но домашние задания до полуночи.', 'yes', 'yes', 'yes', null, 7, 9),
        r('demo-master-r2', '2026-09-25', '23:50', null, 'Две пары оказались пересказом того, что я уже знаю. Начинаю уставать.', 'no', 'yes', 'no', 'Пройти онлайн-курсы', 5, 9),
        r('demo-master-r3', '2026-10-10', '21:15', null, 'Договорилась на работе о гибком графике по вторникам — стало легче.', 'yes', 'no', 'yes', null, 6, 8),
        r('demo-master-r4', '2026-10-28', '20:00', null, 'Проект по исследованию пользователей с реальным заказчиком — ради этого и шла.', 'yes', 'no', 'yes', null, 8, 9),
        r('demo-master-r5', '2026-11-14', '22:40', null, 'Сессия близко, сил меньше, но интерес не пропал. Познакомилась с классными людьми.', 'yes', 'yes', 'yes', null, 7, 9),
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
