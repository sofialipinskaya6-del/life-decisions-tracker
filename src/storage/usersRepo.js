// Mock-авторизация без сервера: пользователи и сессия в localStorage этого браузера.
// Пароль хранится как SHA-256 (crypto.subtle) без соли — это демо, а не защита.
import { copyDecisionsToUser } from './decisionsRepo.js'

const SCHEMA_VERSION = 1
const USERS_KEY = 'ldt:v1:users'
const SESSION_KEY = 'ldt:v1:session'
/** Пользователь до появления входа: его записи копируются первому зарегистрированному аккаунту. */
export const LEGACY_USER_ID = 'local'

export const MIN_PASSWORD_LENGTH = 6
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Ошибка входа или регистрации; field — поле формы, к которому она относится (или null — общая). */
export class AuthError extends Error {
  constructor(message, field = null) {
    super(message)
    this.field = field
  }
}

const newId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export const normalizeEmail = (email) => email.trim().toLowerCase()

function readJSON(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch (error) {
    console.error(`Не удалось прочитать ${key} из localStorage`, error)
    return null
  }
}

function loadUsers() {
  const data = readJSON(USERS_KEY)
  return Array.isArray(data?.users) ? data.users : []
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, users }))
}

async function hashPassword(password) {
  if (!globalThis.crypto?.subtle) {
    throw new AuthError('Браузер не поддерживает шифрование: откройте сайт через localhost или https.')
  }
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Данные пользователя для интерфейса — без хеша пароля. */
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email })

function startSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, createdAt: new Date().toISOString() }))
  return publicUser(user)
}

export const usersRepo = {
  /** Вошедший пользователь или null. Сессия на несуществующего пользователя удаляется. */
  getSessionUser() {
    const session = readJSON(SESSION_KEY)
    if (!session?.userId) return null
    const user = loadUsers().find((u) => u.id === session.userId)
    if (!user) {
      localStorage.removeItem(SESSION_KEY)
      return null
    }
    return publicUser(user)
  },

  async register({ name, email, password }) {
    const users = loadUsers()
    const normalized = normalizeEmail(email)
    if (users.some((u) => u.email === normalized)) {
      throw new AuthError('Этот email уже зарегистрирован', 'email')
    }
    const user = {
      id: newId(),
      name: name.trim(),
      email: normalized,
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    }
    // Первая регистрация в этом браузере получает записи, сделанные до появления входа.
    // Ключ "local" остаётся нетронутым как резерв.
    if (users.length === 0) copyDecisionsToUser(LEGACY_USER_ID, user.id)
    saveUsers([...users, user])
    return startSession(user)
  },

  async login({ email, password }) {
    const user = loadUsers().find((u) => u.email === normalizeEmail(email))
    const hash = await hashPassword(password)
    if (!user || user.passwordHash !== hash) {
      throw new AuthError('Неверный email или пароль')
    }
    return startSession(user)
  },

  logout() {
    localStorage.removeItem(SESSION_KEY)
  },
}
