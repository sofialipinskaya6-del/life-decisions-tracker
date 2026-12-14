// Mock-авторизация без сервера: пользователи и сессия в localStorage этого браузера.
// Пароль хранится как PBKDF2-SHA-256 со случайной солью (crypto.subtle). Это всё ещё демо:
// без сервера данные защищены только тем, что у постороннего нет доступа к браузеру.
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

/** Параметры хеша (ИДЗ2, аудит безопасности): соль 16 байт, 600 000 итераций — рекомендация OWASP для PBKDF2-SHA-256. */
export const PASSWORD_ALGO = 'PBKDF2-SHA-256'
export const PBKDF2_ITERATIONS = 600_000
const SALT_BYTES = 16

function requireSubtle() {
  if (!globalThis.crypto?.subtle) {
    throw new AuthError('Браузер не поддерживает шифрование: откройте сайт через localhost или https.')
  }
  return crypto.subtle
}

const toHex = (bytes) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)))

async function pbkdf2(password, saltHex, iterations) {
  const subtle = requireSubtle()
  const key = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations }, key, 256)
  return toHex(bits)
}

/** Запись passwordKdf: { algo, iterations, salt, hash } — сам пароль не хранится. */
async function createPasswordRecord(password) {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(SALT_BYTES)))
  return { algo: PASSWORD_ALGO, iterations: PBKDF2_ITERATIONS, salt, hash: await pbkdf2(password, salt, PBKDF2_ITERATIONS) }
}

/** Хеш первой версии (до ИДЗ2): SHA-256 без соли — нужен только чтобы проверить и обновить старые аккаунты. */
async function legacySha256(password) {
  return toHex(await requireSubtle().digest('SHA-256', new TextEncoder().encode(password)))
}

/** Сравнение строк без раннего выхода: время не зависит от того, где первое различие. */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

// Для несуществующего email считаем хеш всё равно: время ответа не выдаёт, есть ли такой аккаунт.
const DUMMY_SALT = '00'.repeat(SALT_BYTES)

/** true — пароль подходит. Поддерживает старый формат passwordHash (SHA-256 без соли). */
async function verifyPassword(user, password) {
  if (user?.passwordKdf?.algo === PASSWORD_ALGO) {
    const { salt, iterations, hash } = user.passwordKdf
    return safeEqual(await pbkdf2(password, salt, iterations), hash)
  }
  if (user?.passwordHash) return safeEqual(await legacySha256(password), user.passwordHash)
  await pbkdf2(password, DUMMY_SALT, PBKDF2_ITERATIONS)
  return false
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
      passwordKdf: await createPasswordRecord(password),
      createdAt: new Date().toISOString(),
    }
    // Первая регистрация в этом браузере получает записи, сделанные до появления входа.
    // Ключ "local" остаётся нетронутым как резерв.
    if (users.length === 0) copyDecisionsToUser(LEGACY_USER_ID, user.id)
    saveUsers([...users, user])
    return startSession(user)
  },

  async login({ email, password }) {
    const users = loadUsers()
    const user = users.find((u) => u.email === normalizeEmail(email))
    if (!(await verifyPassword(user, password))) {
      throw new AuthError('Неверный email или пароль')
    }
    // Аккаунт со старым хешем (SHA-256 без соли) при входе переводится на PBKDF2 с солью.
    if (user.passwordHash) {
      const { passwordHash: _legacy, ...rest } = user
      const upgraded = { ...rest, passwordKdf: await createPasswordRecord(password) }
      saveUsers(users.map((u) => (u.id === user.id ? upgraded : u)))
    }
    return startSession(user)
  },

  logout() {
    localStorage.removeItem(SESSION_KEY)
  },
}
