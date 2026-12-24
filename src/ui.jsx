import { Fragment, memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, animate, motion, useDragControls, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { INK, YELLOW, PAPER, SKY, MUTED, HONEY, NIGHT, PALE, EDGE, FONT } from './tokens.js'
import { spring, easeOut, fadeIn, fadeOut, tick } from './motion.js'

export const HEAD = { fontWeight: 700, fontStretch: '116%', letterSpacing: '-0.02em', lineHeight: 1.1 }
const LINE = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }

export function Icon({ d, w = 2.4, size = 24, className }) {
  return (
    <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={w} {...LINE} style={{ flex: 'none', display: 'block' }}>
      <path d={d} />
    </svg>
  )
}

// ---------- Text, der sich ändert ----------

// Ändert sich etwas in schneller Folge (Regler ziehen, Plus gedrückt halten), wird sofort getauscht statt animiert.
// Sonst überlagern sich die alten Ziffern.
function useRapid(value) {
  const r = useRef({ value, at: 0, rapid: false }).current
  if (r.value !== value) { const now = performance.now(); r.rapid = now - r.at < 170; r.at = now; r.value = value }
  return r.rapid
}

// Zahl, deren Ziffern in Richtung der Änderung rollen: größer von unten, kleiner von oben
export function Roll({ value }) {
  const text = String(value), last = useRef(text), dir = useRef(1), num = (s) => parseFloat(s.replace(/[^\d,.:]/g, '').replace(':', '').replace(',', '.')) || 0
  if (last.current !== text) { dir.current = num(text) >= num(last.current) ? 1 : -1; last.current = text }
  const chars = [...text], rapid = useRapid(text), move = { d: dir.current, rapid }
  return (
    <span style={{ whiteSpace: 'nowrap' }}>
      <span className="sr">{text}</span>
      {chars.map((c, i) => (
        <span key={chars.length - i} aria-hidden="true" style={{ display: 'inline-grid', whiteSpace: 'pre' }}>
          <AnimatePresence initial={false} custom={move}>
            <motion.span
              key={c}
              custom={move}
              variants={{ enter: ({ d, rapid }) => (rapid ? { y: '0em', opacity: 1 } : { y: d * 0.55 + 'em', opacity: 0 }), in: { y: '0em', opacity: 1 }, out: ({ d, rapid }) => (rapid ? { opacity: 0, transition: { duration: 0 } } : { y: d * -0.55 + 'em', opacity: 0, transition: { duration: 0.12 } }) }}
              initial="enter" animate="in" exit="out" transition={{ ...spring.digit, opacity: { duration: 0.14 } }}
              style={{ gridArea: '1 / 1' }}
            >{c}</motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  )
}

// Wort oder Satz, der gegen einen anderen getauscht wird
export function Swap({ children, block, align = 'center', id }) {
  const calmly = { enter: (r) => (r ? { y: '0em', opacity: 1 } : { y: '0.6em', opacity: 0 }), in: { y: '0em', opacity: 1, transition: { ...spring.digit, opacity: { duration: 0.16 } } }, out: (r) => (r ? { opacity: 0, transition: { duration: 0 } } : { y: '-0.6em', opacity: 0, transition: fadeOut }) }
  const text = id ?? (Array.isArray(children) ? children.join('') : String(children ?? '')), rapid = useRapid(text)
  return (
    <span style={{ display: block ? 'grid' : 'inline-grid', justifyItems: align }}>
      <AnimatePresence initial={false} custom={rapid}>
        <motion.span key={text} custom={rapid} variants={calmly} initial="enter" animate="in" exit="out" style={{ gridArea: '1 / 1' }}>{children}</motion.span>
      </AnimatePresence>
    </span>
  )
}

export const Approx = ({ size = 20, children }) => (
  <strong style={{ fontSize: +size, lineHeight: 1, whiteSpace: 'nowrap', fontStretch: '112%', letterSpacing: '-0.02em' }}>≈ {children}</strong>
)

// ---------- Knöpfe ----------

export function Cta({ onClick, children, tone, disabled, busy, style }) {
  const bg = tone === 'yellow' ? (disabled ? '#8A8F9F' : YELLOW) : disabled ? MUTED : INK
  return (
    <motion.button className="wide" onClick={onClick} disabled={!!disabled} initial={false} animate={{ backgroundColor: bg }} transition={{ duration: 0.2 }}
      style={{ flex: 'none', position: 'relative', overflow: 'hidden', width: '100%', height: 60, border: 0, borderRadius: 30, color: tone === 'yellow' ? INK : '#FFFFFF', font: `700 18px ${FONT}`, cursor: 'pointer', transition: 'scale .32s var(--spring), color .2s', ...style }}>
      {busy && <motion.span aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.25, ease: [0.3, 0, 0.3, 1] }} style={{ position: 'absolute', inset: 0, background: '#4F5B80', transformOrigin: '0 50%' }} />}
      <span style={{ position: 'relative' }}><Swap>{children}</Swap></span>
    </motion.button>
  )
}
export const OutlineCta = ({ onClick, children, style }) => (
  <button className="wide" onClick={onClick} style={{ width: '100%', height: 56, border: 0, borderRadius: 28, background: PAPER, color: INK, font: `700 16px ${FONT}`, cursor: 'pointer', ...style }}>{children}</button>
)
// Zweitwichtige Knöpfe sind eine ruhige Fläche ohne Kontur. Die Fläche richtet sich nach dem Grund
const SOFT = { light: PAPER, dark: NIGHT, yellow: PALE }
export const Pill = ({ onClick, children, tone = 'light', label, style }) => (
  <button onClick={onClick} aria-label={label} style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 6, height: 44, border: 0, borderRadius: 22, background: SOFT[tone], padding: '0 16px', color: 'inherit', font: `600 16px ${FONT}`, cursor: 'pointer', ...style }}>{children}</button>
)
export const RoundNav = ({ onClick, label, icon, tone = 'light' }) => (
  <button onClick={onClick} aria-label={label} style={{ flex: 'none', width: 44, height: 44, border: 0, borderRadius: 22, background: SOFT[tone], padding: 11, color: 'inherit', cursor: 'pointer' }}>
    <Icon d={icon} size={22} />
  </button>
)
export const ICON = { back: 'M20 12H5M11 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18', go: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', edit: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', find: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16.5 16.5L21 21', info: 'M12 11v6M12 7v.01', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5' }

// Plus und Minus. Gedrückt halten zählt weiter und wird dabei schneller
export function Round({ onPress, label, icon, size = 52 }) {
  const act = useRef(onPress), timer = useRef(), held = useRef(false), s = +size
  act.current = onPress
  const stop = () => clearTimeout(timer.current)
  useEffect(() => stop, [])
  const down = (e) => {
    if (e.button) return
    held.current = false
    let wait = 150
    const again = () => { held.current = true; act.current(); tick(4); wait = Math.max(55, wait * 0.9); timer.current = setTimeout(again, wait) }
    timer.current = setTimeout(again, 420)
  }
  return (
    <button aria-label={label} onPointerDown={down} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
      onClick={() => { if (!held.current) { act.current(); tick(4) } held.current = false }}
      style={{ flex: 'none', width: s, height: s, border: 0, borderRadius: s / 2, background: PAPER, color: INK, padding: (s - 28) / 2, cursor: 'pointer' }}>
      <Icon d={icon} />
    </button>
  )
}

// Häkchen: Kreis poppt, Haken zeichnet sich
export function Check({ on, size = 30, fill = INK, ring = INK, ringOff = '#8C897F', mark = '#FFFFFF', w = 2.8, rw = 2 }) {
  return (
    <motion.svg aria-hidden="true" width={size} height={size} viewBox="0 0 30 30" initial={false} animate={{ scale: on ? [0.8, 1] : 1 }} transition={spring.pop} style={{ flex: 'none', display: 'block', overflow: 'visible' }}>
      <circle cx="15" cy="15" r="13" fill="none" stroke={on ? ring : ringOff} strokeWidth={rw} style={{ transition: 'stroke .15s' }} />
      <motion.circle cx="15" cy="15" r="13" fill={fill} initial={false} animate={{ scale: on ? 1 : 0 }} transition={on ? spring.snappy : { duration: 0.12 }} />
      <motion.path d="M9 15l4 4 8-9" stroke={mark} strokeWidth={w} {...LINE} initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={on ? { pathLength: { duration: 0.2, delay: 0.06, ease: 'easeOut' }, opacity: { duration: 0.01, delay: 0.06 } } : { duration: 0.08 }} />
    </motion.svg>
  )
}

// Umschalter mit gleitender Marke
export function Switch({ options, h = 50 }) {
  const n = options.length, at = Math.max(0, options.findIndex((o) => o.on)), H = +h
  return (
    <div style={{ position: 'relative', display: 'flex', height: H, boxSizing: 'border-box', borderRadius: H / 2, background: PAPER, padding: 4 }}>
      <span aria-hidden="true" style={{ position: 'absolute', inset: 4 }}>
        <motion.span initial={false} animate={{ x: at * 100 + '%' }} transition={spring.snappy} style={{ display: 'block', width: 100 / n + '%', height: '100%', borderRadius: H / 2, background: INK }} />
      </span>
      {options.map((o) => (
        <button key={o.name} onClick={() => { o.pick(); tick(4) }} aria-pressed={o.on} style={{ position: 'relative', flex: '1 1 0', minWidth: 0, border: 0, padding: 0, background: 'none', color: o.on ? '#FFFFFF' : INK, font: `600 16px ${FONT}`, cursor: 'pointer', transition: 'color .16s, scale .32s var(--spring)' }}>{o.name}</button>
      ))}
    </div>
  )
}

// ---------- Eingaben ----------

export const tile = { display: 'block', boxSizing: 'border-box', minWidth: 0, borderRadius: 20, padding: '11px 14px 9px', background: PAPER }
export const Num = ({ value, onChange, unit, sign = '', size = 24, readOnly }) => (
  <span style={{ display: 'flex', alignItems: 'baseline' }}>
    <span style={{ font: `700 ${size}px/1.25 ${FONT}` }}>{sign}</span>
    <input inputMode="decimal" value={value} onChange={onChange} readOnly={readOnly} onFocus={(e) => e.target.select()} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
      style={{ flex: 1, minWidth: 0, width: 0, height: 32, border: 0, padding: 0, background: 'none', color: INK, font: `700 ${size}px/32px ${FONT}`, letterSpacing: '-0.02em', outline: 'none' }} />
    <span style={{ fontSize: 15, color: MUTED, paddingLeft: 3 }}>{unit}</span>
  </span>
)
export const Field = ({ p, label, size = 24 }) => (
  <label className="fld" style={{ ...tile, background: p.bg, transition: 'background-color .2s, box-shadow .16s' }}>
    <span style={{ display: 'block', fontSize: 15, lineHeight: 1.2, color: MUTED, whiteSpace: 'nowrap' }}>{label}</span>
    <Num value={p.v} onChange={p.set} unit={p.unit} sign={p.sign} size={size} readOnly={p.ro} />
  </label>
)

// Zeitrad: ziehen mit Schwung, Mausrad, antippen, Pfeiltasten
const ROW = 44, MID = 88
function WheelItem({ y, i, text }) {
  const off = useTransform(y, (v) => Math.abs(v - MID + i * ROW) / ROW)
  const opacity = useTransform(off, [0, 1, 2, 3], [1, 0.62, 0.42, 0.2]), scale = useTransform(off, [0, 1, 2], [1, 0.86, 0.78])
  return <motion.div style={{ height: ROW, textAlign: 'center', fontSize: 28, lineHeight: ROW + 'px', fontWeight: 700, letterSpacing: '-0.02em', opacity, scale }}>{text}</motion.div>
}
export function Wheel({ name, items, index, pick, scale = 1 }) {
  const y = useMotionValue(MID - index * ROW), box = useRef(), drag = useRef(null), cur = useRef(index), run = useRef(), calm = useReducedMotion()
  const last = items.length - 1, clamp = (n) => Math.max(0, Math.min(last, n)), pickRef = useRef(pick)
  pickRef.current = pick
  const choose = (n) => { if (n !== cur.current) { cur.current = n; tick(4); pickRef.current(n) } }
  const settle = (n, velocity = 0) => { run.current?.stop(); run.current = calm ? (y.set(MID - n * ROW), null) : animate(y, MID - n * ROW, { type: 'spring', stiffness: 260, damping: 30, velocity }) }
  useEffect(() => { if (!drag.current && index !== cur.current) { cur.current = index; settle(index) } }, [index])
  useEffect(() => () => run.current?.stop(), [])
  // Während sich das Rad dreht, zählt schon, was in der Mitte steht
  useEffect(() => y.on('change', (v) => choose(clamp(Math.round((MID - v) / ROW)))), [y])
  useEffect(() => {
    const el = box.current; let sum = 0, idle
    const roll = (e) => {
      e.preventDefault(); sum += e.deltaMode ? e.deltaY * 30 : e.deltaY
      clearTimeout(idle); idle = setTimeout(() => (sum = 0), 160)
      if (Math.abs(sum) >= 40) { const to = clamp(cur.current + Math.sign(sum) * Math.min(3, Math.floor(Math.abs(sum) / 40))); sum = 0; settle(to) }
    }
    el.addEventListener('wheel', roll, { passive: false })
    return () => { el.removeEventListener('wheel', roll); clearTimeout(idle) }
  }, [])
  const down = (e) => { run.current?.stop(); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { from: e.clientY, y0: y.get(), moved: false, trail: [[e.timeStamp, e.clientY]] } }
  const move = (e) => {
    const d = drag.current; if (!d) return
    const dy = (e.clientY - d.from) / scale; if (Math.abs(dy) > 4) d.moved = true
    d.trail.push([e.timeStamp, e.clientY]); if (d.trail.length > 6) d.trail.shift()
    let to = d.y0 + dy; const lo = MID - last * ROW, over = to > MID ? to - MID : to < lo ? to - lo : 0
    y.set(over ? to - over * 0.65 : to)
  }
  const up = (e) => {
    const d = drag.current; if (!d) return
    drag.current = null
    if (!d.moved) { const r = box.current.getBoundingClientRect(); return settle(clamp(Math.round((MID - y.get()) / ROW) + Math.floor((e.clientY - r.top) / scale / ROW) - 2)) }
    const [t0, p0] = d.trail[0], [t1, p1] = d.trail[d.trail.length - 1], fresh = e.timeStamp - t1 < 60, vel = fresh && t1 > t0 ? (p1 - p0) / scale / (t1 - t0) * 1000 : 0
    settle(clamp(Math.round((MID - (y.get() + vel * 0.16)) / ROW)), vel)
  }
  return (
    <div ref={box} role="spinbutton" tabIndex={0} aria-label={name} aria-valuenow={+items[index]} aria-valuetext={items[index]} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onKeyDown={(e) => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d) { e.preventDefault(); settle(clamp(cur.current + d)) } }}
      style={{ position: 'relative', width: 110, height: 220, overflow: 'hidden', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', cursor: 'grab', borderRadius: 26 }}>
      <motion.div style={{ y }}>{items.map((t, i) => <WheelItem key={i} y={y} i={i} text={t} />)}</motion.div>
    </div>
  )
}

// ---------- Zeichnungen ----------

export const Food = memo(function Food({ item, w, h }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 62 104" width={w} height={h} style={{ display: 'block', flex: 'none', overflow: 'visible' }}>
      <path d={item.d1} fill={item.f1} stroke={item.line} strokeWidth="2.5" strokeLinejoin="round" style={{ transition: 'stroke .2s' }} />
      <path d={item.d2} fill={item.f2} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d={item.d3} fill={item.f3} stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}, (a, b) => a.item.d1 === b.item.d1 && a.item.line === b.item.line && a.w === b.w)

// Die Figur als reine Zeichnung. dark = auf Dunkelblau
export function FigureShape({ f, dark }) {
  const L = dark ? '#FFFFFF' : INK, skin = dark ? INK : '#FFFFFF', shirt = dark ? YELLOW : '#FFFFFF'
  const s = (d, stroke, w, fill = 'none') => <path d={d} fill={fill} stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  return (
    <>
      {s(f.ground, L, 2)}{s(f.speed, L, 3)}{s(f.far, '#4F5B80', 8)}{s(f.pack, L, 17)}{s(f.pack, SKY, 12)}{s(f.bike, L, 3)}{s(f.near, L, 9)}{s(f.body, L, 19)}{s(f.body, shirt, 13.5)}{s(f.arm, L, 7.5)}
      <circle cx={f.x} cy={f.y} r="11.5" fill={skin} stroke={L} strokeWidth="2.5" />
      <path d={f.cap} fill={SKY} stroke={L} strokeWidth={f.capW} strokeLinejoin="round" />
      {s(f.eye, L, 2.6)}{s(f.mouth, L, 2, skin)}{s(f.sweat, L, 2, SKY)}
    </>
  )
}

// Die Figur in Bewegung: Die gewählte tritt oder läuft, je Stufe schneller. Abgewählt rollt sie aus und steht wieder in ihrer Pose
const CADENCE = { rad: [4.6, 6.4, 8.6, 12], lauf: [6.6, 8, 9.6, 12], berg: [3.2, 4, 5, 6.2], ski: [3.6, 4.6, 5.8, 7.4] }
export function Figure({ i, kind, live, width, figure }) {
  const calm = useReducedMotion(), [ph, setPh] = useState(null), state = useRef({ ph: 0, v: 0 })
  useEffect(() => {
    if (calm) { setPh(null); return }
    const s = state.current, full = CADENCE[kind][i], TAU = Math.PI * 2
    if (!live && !s.v) return
    let raf, t0
    const step = (t) => {
      const dt = Math.min(0.04, (t - (t0 ?? t)) / 1000); t0 = t
      s.v += ((live ? full : full * 0.7) - s.v) * Math.min(1, dt * 6)
      const next = s.ph + s.v * dt
      if (!live && Math.floor(next / TAU) > Math.floor(s.ph / TAU)) { s.ph = 0; s.v = 0; setPh(null); return }
      s.ph = next % (TAU * 50); setPh(s.ph); raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [live, kind, i, calm])
  const moving = ph != null, f = figure(i, kind, moving ? (kind === 'rad' ? ph + 1.05 : ph) : null)
  const bob = !moving || kind === 'rad' ? 0 : -Math.abs(Math.sin(ph)) * [1.5, 2.5, 3, 4][i]
  return (
    <svg aria-hidden="true" viewBox="0 -24 120 122" style={{ flex: 'none', width, height: 'auto', display: 'block', overflow: 'visible', transition: 'width .45s var(--spring)' }}>
      <g transform={`translate(0 ${bob.toFixed(2)})`}><FigureShape f={{ ...f, ground: 'M0 0' }} /></g>
      <path d={f.ground} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

// Glukose und Fruktose als geteilter Balken
export const Sugar = ({ g, f, w, label, h = 30 }) => (
  <div role="img" aria-label={label}>
    <div style={{ boxSizing: 'border-box', height: +h, display: 'flex', border: `2.5px solid ${INK}`, background: YELLOW }}>
      <motion.span initial={{ width: '0%' }} animate={{ width: w }} transition={{ ...spring.page, delay: 0.08 }} style={{ background: HONEY, borderRight: `2.5px solid ${INK}`, boxSizing: 'border-box' }} />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 16, lineHeight: 1.25 }}>
      <span><strong><Roll value={g} /></strong> Glukose</span>
      <span><strong><Roll value={f} /></strong> Fruktose</span>
    </div>
  </div>
)

// ---------- Aufbau ----------

// Kopf eines Screens: Knöpfe oben, darunter der Titel und eine Zeile dazu
export const Bar = ({ onBack, tone, children }) => (
  <div style={{ flex: 'none', height: 92, boxSizing: 'border-box', padding: `48px ${EDGE}px 0`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
    <RoundNav onClick={onBack} label="Zurück" icon={ICON.back} tone={tone} />
    {children}
  </div>
)
export const Title = ({ children, sub, tone }) => (
  <div style={{ flex: 'none', padding: `32px ${EDGE}px 0` }}>
    <h1 style={{ margin: 0, fontSize: 30, ...HEAD }}><Swap align="start">{children}</Swap></h1>
    {sub && <p style={{ margin: '6px 0 0', fontSize: 16, lineHeight: 1.35, color: tone === 'dark' ? '#C3CADB' : MUTED }}><Swap align="start">{sub}</Swap></p>}
  </div>
)
export const Top = ({ title, children }) => (
  <div style={{ flex: 'none', padding: `56px ${EDGE}px 0` }}><h1 style={{ margin: 0, fontSize: 32, ...HEAD }}>{title}</h1>{children}</div>
)
// Antippbare Angabe auf Papier, öffnet ein Sheet
export const Tile = ({ label, children, onClick }) => (
  <button className="wide" onClick={onClick} style={{ flex: 'none', width: '100%', height: 76, border: 0, borderRadius: 20, background: PAPER, color: INK, padding: '0 16px 0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, font: `400 15px/1.35 ${FONT}`, textAlign: 'left', cursor: 'pointer' }}>
    <span style={{ minWidth: 0 }}><span style={{ display: 'block', color: MUTED }}>{label}</span><strong style={{ fontSize: 18 }}>{children}</strong></span>
    <Icon className="go" d={ICON.go} size={22} />
  </button>
)
// Zeile in einer Liste: links Name und Erklärung, rechts der Wert
export const Row = ({ name, note, children, onClick, label, h = 76, grow }) => (
  <button className="row" onClick={onClick} aria-label={label} style={{ ...(grow ? { flex: '1 1 0', maxHeight: 92 } : { flex: 'none' }), width: '100%', minHeight: h, boxSizing: 'border-box', border: 0, background: '#FFFFFF', color: INK, padding: `0 ${EDGE - 4}px 0 ${EDGE}px`, display: 'flex', alignItems: 'center', gap: 10, font: `400 16px/1.35 ${FONT}`, textAlign: 'left', cursor: 'pointer' }}>
    <span style={{ flex: 1, minWidth: 0 }}><strong style={{ display: 'block', fontSize: 18 }}>{name}</strong><span style={{ color: MUTED }}>{note}</span></span>
    {children}
    <Icon className="go" d={ICON.go} size={22} />
  </button>
)
export const Term = ({ value, est, children }) => (
  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
    <strong style={{ fontSize: 24, lineHeight: 1.2, whiteSpace: 'nowrap', ...(est && { fontStretch: '112%', letterSpacing: '-0.02em' }) }}>{est && '≈ '}{value}</strong>
    <span style={{ fontSize: 15, lineHeight: 1.25 }}>{children}</span>
  </span>
)
export const Op = ({ children }) => <strong style={{ fontSize: 24, lineHeight: 1.2 }}>{children}</strong>
export const Source = ({ href, children }) => <a href={href} target="_blank" rel="noopener" style={{ color: 'inherit', fontWeight: 600, textUnderlineOffset: 3 }}>{children}</a>
export const Count = ({ title, sub, value, onLess, onMore, less, more }) => (
  <div role="group" aria-label={title} style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
    <span style={{ flex: 1, minWidth: 0, fontSize: 15, lineHeight: 1.3, color: MUTED }}><strong style={{ display: 'block', fontSize: 18, color: INK }}>{title}</strong>{sub}</span>
    <Round onPress={onLess} label={less} icon="M5 12h14" size={48} />
    <strong style={{ minWidth: 44, textAlign: 'center', fontSize: 24, whiteSpace: 'nowrap' }}><Roll value={value} /></strong>
    <Round onPress={onMore} label={more} icon="M12 5v14M5 12h14" size={48} />
  </div>
)

// Sheets, die ein Screen selbst öffnet, liegen trotzdem über allem
export const Over = ({ children }) => createPortal(children, document.getElementById('over'))

// Sheet: federt hoch, lässt sich am Kopf nach unten wegziehen
export function Sheet({ onClose, title, children, maxH = 790 }) {
  const drag = useDragControls(), box = useRef()
  useEffect(() => { const esc = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', esc); return () => removeEventListener('keydown', esc) })
  return (
    <motion.div exit={{ pointerEvents: 'none' }} style={{ position: 'absolute', inset: 0, zIndex: 5 }}>
      <motion.button className="flat" onClick={onClose} aria-label="Schließen" tabIndex={-1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ position: 'absolute', inset: 0, width: '100%', border: 0, background: 'rgba(20,29,56,.6)', cursor: 'pointer' }} />
      <motion.div ref={box} role="dialog" aria-modal="true" aria-label={title} className="scroll"
        initial={{ y: '100%' }} animate={{ y: '0%' }} exit={{ y: '100%', transition: { duration: 0.22, ease: [0.4, 0, 0.9, 0.6] } }} transition={spring.sheet}
        drag="y" dragControls={drag} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.04, bottom: 1 }}
        onDragEnd={(_, i) => { if (i.offset.y > box.current.offsetHeight * 0.3 || i.velocity.y > 500) onClose() }}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: maxH, boxSizing: 'border-box', background: '#FFFFFF', borderRadius: '32px 32px 0 0', padding: `20px ${EDGE}px 28px`, boxShadow: '0 60px 0 #FFFFFF' }}>
        <div onPointerDown={(e) => { if (!e.target.closest('button')) drag.start(e) }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: `-20px -${EDGE}px 0`, padding: `20px 14px 0 ${EDGE}px`, touchAction: 'none', cursor: 'grab' }}>
          <h2 style={{ margin: 0, fontSize: 24, ...HEAD }}>{title}</h2>
          <button onClick={onClose} aria-label="Schließen" style={{ width: 44, height: 44, border: 0, background: 'none', padding: 10, color: 'inherit', cursor: 'pointer', flex: 'none' }}><Icon d={ICON.close} /></button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  )
}

export { Fragment, AnimatePresence, motion, animate, useEffect, useLayoutEffect, useRef, useState, useMotionValue, useTransform, useReducedMotion, spring, easeOut, fadeIn, fadeOut, tick }
