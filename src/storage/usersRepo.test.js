// Mock-вход: регистрация, вход, ошибки и хранение пароля.
import { describe, expect, it } from 'vitest'
import { createDecisionsRepo } from './decisionsRepo.js'
import { AuthError, PASSWORD_ALGO, PBKDF2_ITERATIONS, usersRepo } from './usersRepo.js'

const anya = { name: 'ТЕСТ Аня', email: 'Anya@Example.test ', password: 'secret-123' }

const storedUsers = () => JSON.parse(localStorage.getItem('ldt:v1:users')).users

describe('usersRepo', () => {
  it('регистрация создаёт пользователя и сессию; email приводится к нижнему регистру', async () => {
    const user = await usersRepo.register(anya)
    expect(user).toEqual({ id: expect.any(String), name: 'ТЕСТ Аня', email: 'anya@example.test' })
    expect(usersRepo.getSessionUser()).toEqual(user)
  })

  it('пароль не хранится открытым текстом', async () => {
    await usersRepo.register(anya)
    const raw = localStorage.getItem('ldt:v1:users')
    expect(raw).not.toContain(anya.password)
    expect(storedUsers()[0]).not.toHaveProperty('password')
  })

  it('пароль хранится как PBKDF2 с солью: одинаковые пароли у разных людей дают разные хеши', async () => {
    await usersRepo.register(anya)
    await usersRepo.register({ name: 'ТЕСТ Боря', email: 'borya@example.test', password: anya.password })
    const [a, b] = storedUsers().map((u) => u.passwordKdf)
    expect(a).toMatchObject({ algo: PASSWORD_ALGO, iterations: PBKDF2_ITERATIONS })
    expect(a.salt).toMatch(/^[0-9a-f]{32}$/)
    expect(a.hash).toMatch(/^[0-9a-f]{64}$/)
    expect(a.salt).not.toBe(b.salt)
    expect(a.hash).not.toBe(b.hash)
  })

  it('старый аккаунт (SHA-256 без соли) входит по прежнему паролю и переводится на PBKDF2', async () => {
    // SHA-256 от «123456» — формат аккаунтов до ИДЗ2.
    const legacy = {
      id: 'legacy-user',
      name: 'ТЕСТ Старый',
      email: 'old@example.test',
      passwordHash: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
      createdAt: '2026-11-22T10:00:00.000Z',
    }
    localStorage.setItem('ldt:v1:users', JSON.stringify({ schemaVersion: 1, users: [legacy] }))

    await expect(usersRepo.login({ email: legacy.email, password: 'не тот' })).rejects.toThrow('Неверный email или пароль')
    const user = await usersRepo.login({ email: legacy.email, password: '123456' })
    expect(user.id).toBe('legacy-user')

    const [stored] = storedUsers()
    expect(stored).not.toHaveProperty('passwordHash')
    expect(stored.passwordKdf.algo).toBe(PASSWORD_ALGO)
    usersRepo.logout()
    expect((await usersRepo.login({ email: legacy.email, password: '123456' })).id).toBe('legacy-user')
  })

  it('после выхода можно войти снова с тем же паролем', async () => {
    const user = await usersRepo.register(anya)
    usersRepo.logout()
    expect(usersRepo.getSessionUser()).toBeNull()
    expect(await usersRepo.login({ email: 'anya@example.test', password: anya.password })).toEqual(user)
  })

  it('неверный пароль и неизвестный email дают одну и ту же общую ошибку', async () => {
    await usersRepo.register(anya)
    usersRepo.logout()
    const wrongPassword = usersRepo.login({ email: anya.email, password: 'не тот' })
    await expect(wrongPassword).rejects.toThrow(AuthError)
    await expect(wrongPassword).rejects.toThrow('Неверный email или пароль')
    await expect(usersRepo.login({ email: 'nobody@example.test', password: anya.password })).rejects.toThrow(
      'Неверный email или пароль',
    )
    expect(usersRepo.getSessionUser()).toBeNull()
  })

  it('повторная регистрация того же email отклоняется с ошибкой у поля email', async () => {
    await usersRepo.register(anya)
    const error = await usersRepo.register({ ...anya, email: 'ANYA@example.test' }).catch((e) => e)
    expect(error).toBeInstanceOf(AuthError)
    expect(error.field).toBe('email')
    expect(storedUsers()).toHaveLength(1)
  })

  it('сессия на удалённого пользователя сбрасывается', async () => {
    await usersRepo.register(anya)
    localStorage.setItem('ldt:v1:users', JSON.stringify({ schemaVersion: 1, users: [] }))
    expect(usersRepo.getSessionUser()).toBeNull()
    expect(localStorage.getItem('ldt:v1:session')).toBeNull()
  })

  it('записи «local» получает только первый зарегистрированный аккаунт', async () => {
    await createDecisionsRepo('local').create({ title: 'ТЕСТ до входа', decidedAt: '2026-11-01', schedule: [] })
    const first = await usersRepo.register(anya)
    const second = await usersRepo.register({ name: 'ТЕСТ Боря', email: 'borya@example.test', password: 'secret-456' })
    expect(await createDecisionsRepo(first.id).list()).toHaveLength(1)
    expect(await createDecisionsRepo(second.id).list()).toEqual([])
  })
})
