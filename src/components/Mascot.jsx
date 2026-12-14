// Маскот — розовое облачко (DESIGN.md: mascot). Только украшение: никаких функций, щелчки проходят сквозь него.
// Ходит вдоль нижнего края окна, останавливается и меняет позы; при смене страницы машет.
// Скрыт в окнах уже 900px; при системной настройке «уменьшить движение» стоит на месте;
// в фоновой вкладке новые прогулки не начинаются.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

const WIDTH = 84 // ширина маскота на экране, px
const EDGE = 16 // отступ от краёв окна
const SPEED = 70 // px в секунду
const IDLE_POSES = ['stand', 'wave', 'cup', 'read', 'heart']
const WIDE_QUERY = '(min-width: 900px)'
const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

const INK = '#121211' // контур — как основной текст (DESIGN.md: on-surface)
const random = (min, max) => min + Math.random() * (max - min)
const maxX = () => Math.max(EDGE, window.innerWidth - WIDTH - EDGE)

/** Тело-облачко: овал и «бугорки» по краю, одна заливка без контура, как на референсе. */
function Body() {
  const bumps = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    return <circle key={i} cx={60 + Math.cos(a) * 33} cy={58 + Math.sin(a) * 31} r={17} />
  })
  return (
    <g className="mascot-body" fill="var(--app-deco-pink)">
      <ellipse cx="60" cy="58" rx="38" ry="35" />
      {bumps}
    </g>
  )
}

function Face({ pose }) {
  // Глаза смотрят вниз, когда маскот читает или пьёт из чашки.
  const look = pose === 'read' || pose === 'cup' ? 2.5 : 0
  const blink = pose !== 'cup'
  return (
    <g>
      <g className={blink ? 'mascot-eyes' : undefined}>
        <ellipse cx="49" cy="50" rx="6" ry="7.5" fill="#fff" stroke={INK} strokeWidth="1.8" />
        <ellipse cx="71" cy="50" rx="6" ry="7.5" fill="#fff" stroke={INK} strokeWidth="1.8" />
        <circle cx="50" cy={51 + look} r="3.1" fill={INK} />
        <circle cx="72" cy={51 + look} r="3.1" fill={INK} />
      </g>
      {pose === 'cup' ? (
        // Отпивает из чашки — маленький рот «о».
        <ellipse cx="60" cy="68" rx="3" ry="2.6" fill="none" stroke={INK} strokeWidth="2" />
      ) : (
        <path d="M52 66 q8 8 16 0" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      )}
    </g>
  )
}

/** Ноги: белые с контуром, за телом. При ходьбе качаются по очереди. */
function Legs() {
  return (
    <g fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <g className="mascot-leg mascot-leg-left">
        <path d="M45 84 V124 H55 V84" />
        <path d="M45 124 h-9" fill="none" />
      </g>
      <g className="mascot-leg mascot-leg-right">
        <path d="M66 84 V124 H76 V84" />
        <path d="M76 124 h9" fill="none" />
      </g>
    </g>
  )
}

/** Руки и предметы для каждой позы — тонкие чёрные линии, как на референсе. */
function Arms({ pose }) {
  const line = { fill: 'none', stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const leftDown = <path {...line} d="M25 66 Q14 78 18 92" />
  const rightDown = <path {...line} d="M95 66 Q106 78 102 92" />
  switch (pose) {
    case 'walk':
      return (
        <>
          <g className="mascot-arm-swing-left"><path {...line} d="M25 66 Q14 78 18 92" /></g>
          <g className="mascot-arm-swing-right"><path {...line} d="M95 66 Q106 78 102 92" /></g>
        </>
      )
    case 'wave':
      return (
        <>
          {leftDown}
          <g className="mascot-arm-wave">
            <path {...line} d="M95 62 Q110 50 106 32" />
            <path {...line} d="M103 30 l-3 -5 M107 29 l0 -6 M111 31 l3 -5" />
          </g>
        </>
      )
    case 'cup':
      return (
        <>
          {leftDown}
          <path {...line} d="M95 66 Q104 80 88 82" />
          <g className="mascot-steam">
            <path {...line} strokeWidth="1.6" d="M80 64 q-3 -4 0 -8 q3 -4 0 -8" />
            <path {...line} strokeWidth="1.6" d="M88 64 q-3 -4 0 -8 q3 -4 0 -8" />
          </g>
          <path d="M74 70 h20 v10 a8 8 0 0 1 -8 8 h-4 a8 8 0 0 1 -8 -8 z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path {...line} strokeWidth="2" d="M94 73 q6 0 6 4 q0 4 -6 4" />
        </>
      )
    case 'read':
      return (
        <>
          <path {...line} d="M25 66 Q24 84 40 86" />
          <path {...line} d="M95 66 Q96 84 80 86" />
          <path d="M38 74 L60 78 L82 74 L82 96 L60 100 L38 96 Z" fill="var(--app-deco-blue)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path {...line} strokeWidth="1.8" d="M60 78 L60 100" />
        </>
      )
    case 'heart':
      return (
        <>
          <path {...line} d="M25 64 Q12 56 16 40" />
          <path d="M16 38 c-5 -7 -14 -2 -10 5 l10 10 l10 -10 c4 -7 -5 -12 -10 -5 z" fill="var(--app-chart)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" className="mascot-heart" />
          {rightDown}
        </>
      )
    default:
      return (
        <>
          {leftDown}
          {rightDown}
        </>
      )
  }
}

function MascotSvg({ pose }) {
  return (
    <svg viewBox="0 0 120 132" width={WIDTH} height={(WIDTH * 132) / 120} focusable="false">
      <Legs />
      <g className="mascot-bob">
        <Body />
        <Face pose={pose} />
        <Arms pose={pose} />
      </g>
    </svg>
  )
}

export default function Mascot() {
  const location = useLocation()
  const [wide, setWide] = useState(() => window.matchMedia(WIDE_QUERY).matches)
  const [reduced] = useState(() => window.matchMedia(REDUCED_QUERY).matches)
  const [state, setState] = useState(() => ({ x: maxX() - 40, pose: 'stand', facing: 1, duration: 0 }))
  const stateRef = useRef(state)
  const timer = useRef(null)

  // Показываем только на широких окнах; следим за изменением ширины.
  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY)
    const onChange = (e) => setWide(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const update = useCallback((patch) => {
    stateRef.current = { ...stateRef.current, ...patch }
    setState(stateRef.current)
  }, [])

  // Цикл «постоять в позе → пройтись». Все смены состояния — из таймеров, не во время рендера.
  useEffect(() => {
    if (!wide || reduced) return undefined
    const schedule = (fn, ms) => {
      clearTimeout(timer.current)
      timer.current = setTimeout(fn, ms)
    }
    const idle = (pose) => {
      update({ pose: pose ?? IDLE_POSES[Math.floor(Math.random() * IDLE_POSES.length)], duration: 0 })
      schedule(walk, random(6000, 11000))
    }
    const walk = () => {
      // В фоновой вкладке не гуляем — проверим позже.
      if (document.hidden) return schedule(walk, 4000)
      const from = Math.min(stateRef.current.x, maxX())
      let to = random(EDGE, maxX())
      if (Math.abs(to - from) < 160) to = from > maxX() / 2 ? Math.max(EDGE, from - 240) : Math.min(maxX(), from + 240)
      const duration = Math.abs(to - from) / SPEED
      update({ x: to, pose: 'walk', facing: to < from ? -1 : 1, duration })
      schedule(() => idle(), duration * 1000 + 80)
    }
    schedule(() => idle('wave'), 600)
    return () => clearTimeout(timer.current)
  }, [wide, reduced, update])

  // При смене страницы маскот машет, если не идёт.
  useEffect(() => {
    if (!wide || reduced || stateRef.current.pose === 'walk') return undefined
    const t = setTimeout(() => {
      if (stateRef.current.pose !== 'walk') update({ pose: 'wave' })
    }, 0)
    return () => clearTimeout(t)
  }, [location.pathname, wide, reduced, update])

  if (!wide) return null
  const x = reduced ? maxX() - 24 : Math.min(state.x, maxX())
  const pose = reduced ? 'stand' : state.pose
  return (
    <div
      className={`mascot mascot-${pose}`}
      aria-hidden="true"
      style={{ transform: `translateX(${x}px)`, transitionDuration: `${reduced ? 0 : state.duration}s` }}
    >
      <div className="mascot-flip" style={{ transform: `scaleX(${state.facing})` }}>
        <MascotSvg pose={pose} />
      </div>
    </div>
  )
}
