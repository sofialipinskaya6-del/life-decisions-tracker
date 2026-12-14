// Слой данных. UI работает только через этот интерфейс (асинхронные методы),
// поэтому позже localStorage можно заменить на API без изменений в компонентах.
import { todayISO } from '../lib/dates.js'
import {
  CAPSULE_KEYS,
  addInterval,
  canEdit,
  isValidRecurrence,
  nextRecurringDate,
} from '../lib/decisions.js'

const SCHEMA_VERSION = 1
const storageKey = (userId) => `ldt:v1:${userId}:decisions`

const newId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

function load(userId) {
  try {
    const raw = localStorage.getItem(storageKey(userId))
    if (!raw) return []
    const data = JSON.parse(raw)
    if (data.schemaVersion !== SCHEMA_VERSION) {
      // Место для будущих миграций схемы.
      console.warn('Неизвестная версия схемы данных:', data.schemaVersion)
    }
    return Array.isArray(data.decisions) ? data.decisions : []
  } catch (error) {
    console.error('Не удалось прочитать данные из localStorage', error)
    return []
  }
}

function save(userId, decisions) {
  localStorage.setItem(
    storageKey(userId),
    JSON.stringify({ schemaVersion: SCHEMA_VERSION, decisions }),
  )
}

/**
 * Копирует все решения одного пользователя другому (перенос записей "local" при первой регистрации).
 * Исходный ключ не меняется. В копиях userId заменяется на нового владельца. Возвращает число решений.
 */
export function copyDecisionsToUser(fromUserId, toUserId) {
  const decisions = load(fromUserId)
  if (decisions.length === 0) return 0
  save(toUserId, decisions.map((d) => ({ ...d, userId: toUserId })))
  return decisions.length
}

function pickCapsule(input) {
  const capsule = {}
  for (const key of CAPSULE_KEYS) {
    if (key in input) capsule[key] = input[key]
  }
  return capsule
}

function findOrThrow(list, id) {
  const index = list.findIndex((d) => d.id === id)
  if (index < 0) throw new Error('Решение не найдено')
  return index
}

export function createDecisionsRepo(userId) {
  return {
    async list() {
      return load(userId)
    },

    async get(id) {
      return load(userId).find((d) => d.id === id) ?? null
    },

    /**
     * input: поля капсулы + schedule: [{ dueDate }] + recurrence?: { every, unit }.
     * При recurrence в schedule передаётся одна первая дата, следующие добавляются
     * после каждой плановой оценки (см. addReview).
     */
    async create(input) {
      const decision = {
        id: newId(),
        userId,
        createdAt: new Date().toISOString(),
        ...pickCapsule(input),
        recurrence: isValidRecurrence(input.recurrence)
          ? { every: input.recurrence.every, unit: input.recurrence.unit }
          : null,
        schedule: (input.schedule ?? []).map((item) => ({ id: newId(), dueDate: item.dueDate })),
        reviews: [],
      }
      save(userId, [...load(userId), decision])
      return decision
    },

    /** Меняет только поля капсулы и только в течение 24 часов после создания. */
    async update(id, patch) {
      const list = load(userId)
      const index = findOrThrow(list, id)
      if (!canEdit(list[index])) {
        throw new Error('Срок редактирования (24 часа) истёк, запись запечатана')
      }
      list[index] = { ...list[index], ...pickCapsule(patch) }
      save(userId, list)
      return list[index]
    },

    /**
     * Заменяет незакрытые даты оценок. Закрытые (с оценкой) остаются как есть.
     * pending: [{ id?, dueDate }]
     */
    async updateSchedule(id, pending) {
      const list = load(userId)
      const index = findOrThrow(list, id)
      const done = list[index].schedule.filter((item) => item.reviewId)
      const next = pending.map((item) => ({ id: item.id ?? newId(), dueDate: item.dueDate }))
      list[index] = { ...list[index], schedule: [...done, ...next] }
      save(userId, list)
      return list[index]
    },

    /**
     * Смена режима оценок на странице решения. Закрытые даты не трогаются.
     * - 'dates': повтор выключается, незакрытые даты остаются как обычные даты;
     * - 'repeat': повтор включается или меняется интервал, ближайшая дата — сегодня + интервал;
     * - 'none': повтор выключается, незакрытые даты удаляются.
     */
    async setReviewMode(id, mode, recurrence) {
      const list = load(userId)
      const index = findOrThrow(list, id)
      const decision = list[index]
      const done = decision.schedule.filter((item) => item.reviewId)
      if (mode === 'repeat') {
        if (!isValidRecurrence(recurrence)) throw new Error('Укажите интервал от 1 до 99')
        const rule = { every: recurrence.every, unit: recurrence.unit }
        list[index] = {
          ...decision,
          recurrence: rule,
          schedule: [...done, { id: newId(), dueDate: addInterval(todayISO(), rule) }],
        }
      } else if (mode === 'none') {
        list[index] = { ...decision, recurrence: null, schedule: done }
      } else {
        list[index] = { ...decision, recurrence: null }
      }
      save(userId, list)
      return list[index]
    },

    /**
     * input: { scheduleItemId?, result, desiredResultMet, fearsMet, wouldDecideAgain,
     *          preferredAlternative, score, impact }; да/нет хранятся как 'yes' | 'no'.
     */
    async addReview(id, input) {
      const list = load(userId)
      const index = findOrThrow(list, id)
      const decision = list[index]
      const item = decision.schedule.find((s) => s.id === input.scheduleItemId && !s.reviewId)
      const review = {
        id: newId(),
        createdAt: new Date().toISOString(),
        scheduleItemId: item ? item.id : null,
        result: input.result ?? '',
        desiredResultMet: input.desiredResultMet,
        fearsMet: input.fearsMet,
        wouldDecideAgain: input.wouldDecideAgain,
        preferredAlternative: input.wouldDecideAgain === 'no' ? input.preferredAlternative ?? null : null,
        score: input.score,
        impact: input.impact,
      }
      let schedule = decision.schedule.map((s) =>
        item && s.id === item.id ? { ...s, reviewId: review.id } : s,
      )
      // Регулярный режим: после плановой оценки, если впереди дат нет, ставим следующую.
      // Если пользователь удалил следующую дату, повтор остановлен: новых не добавляем
      // до плановой оценки, а её уже не будет.
      if (item && isValidRecurrence(decision.recurrence) && !schedule.some((s) => !s.reviewId)) {
        schedule = [...schedule, { id: newId(), dueDate: nextRecurringDate(item.dueDate, decision.recurrence) }]
      }
      list[index] = {
        ...decision,
        schedule,
        reviews: [...decision.reviews, review],
      }
      save(userId, list)
      return list[index]
    },
  }
}
