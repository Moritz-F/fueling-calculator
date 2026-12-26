// Der fertige Plan und alles, was davon abgeht
import { AnimatePresence, motion, animate, useEffect, useLayoutEffect, useRef, useState, useMotionValue, useReducedMotion, spring, easeOut, fadeOut, tick, HEAD, ICON, Icon, Roll, Swap, Cta, OutlineCta, Pill, RoundNav, Check, Food, Sugar, Bar, Title, Row, Sheet, Over, Term, Op, Source } from '../ui.jsx'
import { INK, YELLOW, PAPER, SKY, MUTED, GREY, HONEY, EDGE, FONT } from '../tokens.js'

// Kommt der Plan frisch aus der Berechnung, liegt seine Zahl genau auf der alten.
// Das Gelb wischt darüber und färbt sie um, danach rückt sie an ihren Platz.
export function Plan({ v, rise }) {
  const [fresh] = useState(rise), late = (delay, y = 14) => (fresh ? { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { ...spring.page, opacity: { duration: 0.2, delay }, delay } } : {})
  const up = Math.max(0, 844 - v.H) * 0.6, plain = { border: 0, background: 'none', padding: 0, color: 'inherit', font: `400 18px/1.3 ${FONT}`, textAlign: 'left', cursor: 'pointer' }
  return (
    <div style={{ position: 'absolute', inset: 0, background: YELLOW, color: INK }}>
      <motion.div {...late(0.75, 0)}><Bar onBack={v.planExit} tone="yellow"><RoundNav onClick={v.editPlan} label="Plan anpassen" icon={ICON.edit} tone="yellow" /></Bar></motion.div>
      <button className="wide" onClick={v.openG} aria-label={`${v.sum} g Kohlenhydrate, warum?`} style={{ ...plain, position: 'absolute', left: EDGE - 6, top: 126 - up * 0.3, height: 124 }}>
        <motion.strong initial={fresh ? { y: 16 + up * 0.3 } : false} animate={{ y: 0 }} transition={{ ...spring.page, delay: 0.72 }} style={{ display: 'block', fontSize: 116, lineHeight: 1, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.05em', whiteSpace: 'nowrap' }}>
          {v.sum}<span style={{ fontSize: 54, letterSpacing: 0 }}> g</span>
        </motion.strong>
      </button>
      <motion.div {...late(0.84)} style={{ position: 'absolute', left: EDGE, right: EDGE, top: 252 - up * 0.45 }}>
        <button onClick={v.openW} style={{ ...plain, minHeight: 32 }}>Kohlenhydrate und <strong>≈ {v.litres} l Wasser</strong></button>
        <br />
        <button onClick={v.go.warum} style={{ ...plain, minHeight: 44, font: `400 16px/1.3 ${FONT}`, textDecoration: 'underline', textUnderlineOffset: 4 }}>So kommt das zustande</button>
      </motion.div>
      <svg aria-hidden="true" viewBox="0 36 390 130" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, top: 356 - up, width: '100%', height: 130, display: 'block' }}><path d={v.area} fill={INK} /></svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 485 - up, bottom: 0, background: INK, color: '#FFFFFF', padding: `20px ${EDGE}px 104px`, display: 'flex', flexDirection: 'column' }}>
        <h2 className="sr">{v.taskHead}, {v.taskNote}</h2>
        {v.parts.map((p, i) => (
          <motion.div key={p.name} {...late(0.5 + i * 0.07, 22)} style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', gap: 13 }}>
            <button onClick={() => { p.tap(); tick(8) }} aria-pressed={p.on} aria-label={p.label} style={{ ...plain, flex: 'none', width: 44, height: 44, marginLeft: -5, padding: 5 }}>
              <Check on={p.on} size={34} fill={YELLOW} ring={YELLOW} ringOff="#FFFFFF" mark={INK} w={3} />
            </button>
            <button className="wide" onClick={p.go} style={{ ...plain, flex: 1, minWidth: 0, height: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ font: `700 22px ${FONT}` }}>{p.name}</strong><Icon className="go" d={ICON.go} />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function Anpassen({ v }) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: '#FFFFFF', color: INK }}>
      <Bar onBack={v.adj2.exit} />
      <Title>Plan anpassen</Title>
      <div className="scroll" style={{ flex: 1, minHeight: 0, padding: '16px 0 12px' }}>
        {v.adj2.rows.map((r) => (
          <Row key={r.name} name={r.name} note={r.v} onClick={r.go} h={72}>
            {r.changed && <motion.strong initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.pop} style={{ borderRadius: 15, background: INK, color: '#FFFFFF', padding: '4px 12px', fontSize: 15 }}>geändert</motion.strong>}
          </Row>
        ))}
        <button onClick={v.askDelPlan} style={{ height: 48, border: 0, background: 'none', padding: `0 ${EDGE}px`, color: MUTED, font: `400 16px ${FONT}`, textDecoration: 'underline', textUnderlineOffset: 4, cursor: 'pointer' }}>Plan löschen</button>
      </div>
      <div style={{ flex: 'none', background: INK, color: '#FFFFFF', padding: `20px ${EDGE}px 28px`, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p role="status" style={{ margin: 0, fontSize: 16, lineHeight: 1.35 }}><strong style={{ fontSize: 20 }}><Swap align="start">{v.adj2.head}</Swap></strong><br /><span style={{ color: '#C3CADB' }}>{v.adj2.sub}</span></p>
        <Cta onClick={v.adj2.save} tone="yellow">{v.adj2.cta}</Cta>
      </div>
    </div>
  )
}

const FLASK = 'M14 78 H136 V160 C124 172 124 186 136 198 V390 H14 V198 C26 186 26 172 14 160Z'
const POWDER = [
  { k: 'malto', fill: HONEY, speck: '#C79C00', grains: 150, time: 0.95, r: 3.4 },
  { k: 'fruc', fill: YELLOW, speck: HONEY, grains: 100, time: 0.7, r: 3.4 },
  { k: 'salt', fill: '#FFFFFF', speck: '#B9B5AA', grains: 40, time: 0.45, r: 3 },
]
const COLS = 41, CW = 124 / (COLS - 1), LEFT = 13, FLOOR = 390, STEEP = 0.4, FULL = 96
const rnd = (a, b) => a + Math.random() * (b - a), col = (x) => Math.max(0, Math.min(COLS - 1, Math.round((x - LEFT) / CW)))
const SPECKS = Array.from({ length: 420 }, (_, i) => [LEFT + 3 + ((i * 47.3) % 118), 300 + ((i * 29.7) % 90)])

// Pulver und Wasser in der Flasche. Jedes Korn fällt einzeln und bleibt liegen, wo es aufkommt.
// Wird der Haufen zu steil, rutscht er nach. Reines Rechnen, gezeichnet wird in <Bottle>.
class Mix {
  constructor(lv, of) {
    this.of = of
    this.heap = Object.fromEntries(POWDER.map((p) => [p.k, new Float32Array(COLS)]))
    this.full = { malto: FLOOR - lv.malto0, fruc: lv.malto0 - lv.fruc0, salt: lv.fruc0 - lv.salt0 }
    this.air = []; this.haze = []; this.queue = []; this.now = null
    this.water = FLOOR + 10; this.speed = 0; this.wet = false; this.amp = 0; this.t = 0; this.pour = 0; this.melt = 0
  }
  top(c) { return FLOOR - POWDER.reduce((h, p) => h + this.heap[p.k][c], 0) }
  land(k, x, share) { const h = this.heap[k], c = col(x), v = this.full[k] * COLS * share; h[c] += v * 0.5; h[Math.max(0, c - 1)] += v * 0.25; h[Math.min(COLS - 1, c + 1)] += v * 0.25; this.slide(k, STEEP) }
  // Nur die oberste Schicht rutscht, die darunter liegt schon fest
  slide(k, steep, rounds = 3) {
    const h = this.heap[k], lim = steep * CW
    for (let n = 0; n < rounds; n++) for (let q = 0; q < COLS - 1; q++) {
      const c = n % 2 ? COLS - 2 - q : q, d = this.top(c + 1) - this.top(c)
      if (d > lim) { const m = Math.min(h[c], (d - lim) / 2); h[c] -= m; h[c + 1] += m } else if (d < -lim) { const m = Math.min(h[c + 1], (-d - lim) / 2); h[c + 1] -= m; h[c] += m }
    }
  }
  // Ohne Animation direkt in den Zustand springen
  jump(kinds) {
    this.air = []; this.haze = []; this.queue = []; this.now = null; this.amp = 0; this.pour = 0; this.melt = 0
    POWDER.forEach((p) => { this.heap[p.k].fill(0); if (kinds.includes(p.k) && !kinds.includes('water')) { for (let i = 0; i < 80; i++) this.land(p.k, 75 + rnd(-9, 9), 1 / 80); this.slide(p.k, STEEP, 60) } })
    this.wet = kinds.includes('water'); this.water = this.wet ? FULL : FLOOR + 10; this.speed = 0
  }
  busy() { return this.now || this.queue.length || this.air.length || this.haze.length || this.amp > 0.1 || this.melt > 0 || Math.abs(this.water - (this.wet ? FULL : FLOOR + 10)) > 0.3 || this.drop }
  step(dt) {
    this.t += dt
    if (!this.now && this.queue.length && !this.air.length) { const k = this.queue.shift(); this.now = { k, p: POWDER.find((p) => p.k === k), left: k === 'water' ? 1 : 0, age: 0, out: 0 }; if (k === 'water') { this.wet = true; this.pour = 0.95 } }
    const n = this.now
    if (n) {
      n.age += dt
      if (n.p) {
        const due = Math.min(n.p.grains, Math.floor((n.age - 0.14) / n.p.time * n.p.grains))
        while (n.out < due) { n.out++; const wob = Math.sin(this.t * 9) * 3; this.air.push({ k: n.k, x: 75 + wob + rnd(-7, 7), y: rnd(62, 76), vx: rnd(-10, 10), vy: rnd(150, 240), share: 1 / n.p.grains }) }
        if (n.out >= n.p.grains) this.now = null
      } else if (n.age > 0.2 && this.pour <= 0 && Math.abs(this.water - FULL) < 3) { this.now = null; this.onFull?.() }
    }
    this.air = this.air.filter((g) => {
      g.vy += 900 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.x = Math.max(LEFT + 4, Math.min(LEFT + 120, g.x))
      if (g.y < this.top(col(g.x))) return true
      this.land(g.k, g.x, g.share); return false
    })
    const upper = [...POWDER].reverse().find((p) => this.heap[p.k].some((h) => h > 0))
    if (upper) this.slide(upper.k, STEEP, 2)
    // Wieder abgehakt: Die Zutat verschwindet zügig
    if (this.drop) { let any = false; this.drop.forEach((k) => { const h = this.heap[k]; for (let c = 0; c < COLS; c++) { h[c] = h[c] < 0.2 ? 0 : h[c] * Math.exp(-dt * 16); if (h[c]) any = true } }); if (!any) this.drop = null }
    // Wasser: steigt, schwappt und wirbelt Pulver auf
    this.pour = Math.max(0, this.pour - dt)
    const to = this.wet ? FULL : FLOOR + 10, wait = n?.k === 'water' && n.age < 0.16
    if (!wait) { this.speed += ((to - this.water) * 42 - this.speed * 13) * dt; this.water += this.speed * dt; if (Math.abs(to - this.water) < 0.3) { this.water = to; this.speed = 0 } }
    this.amp += ((this.pour > 0 && !wait ? 6 : 0) - this.amp) * Math.min(1, dt * (this.pour > 0 ? 9 : 2.8)); if (this.amp < 0.1) this.amp = 0
    if (this.pour > 0 && !wait) for (let i = 0; i < 2; i++) this.cloud(75 + rnd(-26, 26))
    if (this.melt > 0) {
      this.melt = Math.max(0, this.melt - dt)
      for (let i = 0; i < 5; i++) this.cloud(rnd(LEFT + 8, LEFT + 116), 1.6)
      POWDER.forEach((p) => { const h = this.heap[p.k]; for (let c = 0; c < COLS; c++) h[c] = this.melt ? h[c] * Math.exp(-dt * 6.5) : 0 })
    }
    this.haze = this.haze.filter((g) => {
      g.life -= dt; g.vx += Math.sin(this.t * 7 + g.y * 0.06) * 160 * dt; g.vy *= Math.exp(-dt * 1.5); g.x += g.vx * dt; g.y += g.vy * dt
      if (g.x < LEFT + 5 || g.x > LEFT + 119) g.vx *= -1
      g.y = Math.max(this.water + 10, g.y); return g.life > 0
    })
  }
  cloud(x, force = 1) {
    const c = col(x), p = [...POWDER].reverse().find((q) => this.heap[q.k][c] > 0.6), y = this.top(c)
    if (p && this.water < y - 14) this.haze.push({ k: p.k, x, y: y - 2, vx: rnd(-40, 40) * force, vy: -rnd(60, 190) * force, life: rnd(0.35, 0.85) })
  }
}

// Die Flasche. Deckel auf, Pulver rieselt hinein, Wasser drauf. Ist alles drin, geht der Deckel zu, und beim Schütteln löst sich das Pulver auf
export function Bottle({ lv, step, order, height, onReady }) {
  const calm = useReducedMotion(), of = order.length, el = useRef({}), mix = useRef(null), was = useRef(step), raf = useRef(0), timer = useRef(0)
  const [shake, setShake] = useState(0), [closed, setClosed] = useState(step === 0 || step === of)
  if (!mix.current) { mix.current = new Mix(lv, of); mix.current.jump(order.slice(0, step)) }
  const draw = () => {
    const m = mix.current, base = new Float32Array(COLS).fill(FLOOR + 4), dots = (list) => list.map((g) => `M${g.x.toFixed(1)} ${g.y.toFixed(1)}h0`).join('')
    POWDER.forEach((p, n) => {
      const h = m.heap[p.k], under = base.slice(); let line = '', has = false
      for (let c = 0; c < COLS; c++) { if (h[c] > 0.05) has = true; base[c] -= h[c] + (n ? 0 : 4 * (h[c] > 0.05)); line += (c ? 'L' : 'M') + (LEFT + c * CW).toFixed(1) + ' ' + (base[c] - (has ? ((c * 7) % 3) * 0.35 : 0)).toFixed(1) }
      let back = ''; for (let c = COLS - 1; c >= 0; c--) back += 'L' + (LEFT + c * CW).toFixed(1) + ' ' + (under[c] + 0.6).toFixed(1)
      el.current[p.k]?.setAttribute('d', has ? line + back + 'Z' : '')
      el.current[p.k + 'S']?.setAttribute('d', has ? SPECKS.filter(([x, y]) => { const c = col(x); return y > base[c] + 2.5 && y < under[c] - 1.5 }).map(([x, y]) => `M${x.toFixed(1)} ${y}h0`).join('') : '')
      const fly = dots(m.air.filter((g) => g.k === p.k)) + dots(m.haze.filter((g) => g.k === p.k))
      el.current[p.k + 'G']?.setAttribute('d', fly); el.current[p.k + 'O']?.setAttribute('d', fly)
    })
    let d = ''; for (let x = 0; x <= 150; x += 10) d += (x ? 'L' : 'M') + x + ' ' + (m.water + m.amp * Math.sin(x * 0.045 + m.t * 11)).toFixed(1)
    el.current.water?.setAttribute('d', d + 'V402H0Z')
    const j = el.current.jet, age = 0.95 - m.pour, on = m.pour > 0
    if (j) { j.style.opacity = on ? 1 : 0; if (on) { const end = Math.min(m.water + 6, m.top(20) + 2), head = Math.min(end, 66 + age * 1500), tail = m.pour < 0.14 ? Math.min(head, 66 + (0.14 - m.pour) * 2400) : 66; j.setAttribute('d', `M75 ${tail.toFixed(1)}V${head.toFixed(1)}`) } }
  }
  const run = () => {
    cancelAnimationFrame(raf.current); let t0
    const go = (t) => { const dt = Math.min(0.032, (t - (t0 ?? t)) / 1000); t0 = t; if (dt) mix.current.step(dt); draw(); if (mix.current.busy()) raf.current = requestAnimationFrame(go) }
    raf.current = requestAnimationFrame(go)
  }
  useLayoutEffect(draw)
  useEffect(() => () => { cancelAnimationFrame(raf.current); clearTimeout(timer.current) }, [])
  useEffect(() => {
    const m = mix.current, from = was.current; was.current = step
    if (from === step) return
    clearTimeout(timer.current); onReady(false)
    if (calm) { m.jump(order.slice(0, step)); setClosed(step === 0 || step === of); onReady(step === of); draw(); return }
    if (step > from) {
      setClosed(false); m.queue.push(...order.slice(from, step)); tick(8)
      m.onFull = () => { setClosed(true); timer.current = setTimeout(() => { setShake((n) => n + 1); m.melt = 0.75; m.amp = 9; tick(12); run(); onReady(true) }, 260) }
    } else {
      // War schon geschüttelt, liegt das Pulver nach dem Zurücknehmen wieder da
      if (m.now || m.queue.length || m.air.length || from === of) { const w = m.water, v = m.speed; m.jump(order.slice(0, step)); if (from === of) { m.water = w; m.speed = v } }
      else m.drop = order.slice(step, from).filter((k) => k !== 'water')
      m.wet = false; setClosed(step === 0)
    }
    run()
  }, [step])
  const powder = (k, c, w, extra) => <path ref={(n) => { el.current[k] = n }} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" {...extra} />
  return (
    <motion.svg role="img" aria-label="Füllstand der Flasche" viewBox="0 0 150 400" height={height} width={height * 0.375} initial={false} animate={shake && !calm ? { rotate: [0, -5, 5, -4, 3, -1.5, 0], y: [0, -7, 2, -5, 1, 0, 0] } : {}} transition={{ duration: 0.68, ease: 'easeInOut' }} key={'b' + shake} style={{ display: 'block', overflow: 'visible', transformOrigin: '50% 70%' }}>
      <defs><clipPath id="bot"><path d={FLASK} /></clipPath></defs>
      <path d="M24 60 H126 V76 H24Z" fill={INK} />
      <g clipPath="url(#bot)">
        <rect x="0" y="70" width="150" height="330" fill={PAPER} />
        <path ref={(n) => { el.current.water = n }} fill={SKY} />
        <path ref={(n) => { el.current.jet = n }} fill="none" stroke={SKY} strokeWidth={13} strokeLinecap="round" style={{ opacity: 0 }} />
        {POWDER.map((p) => (
          <g key={p.k}>
            <path ref={(n) => { el.current[p.k] = n }} fill={p.fill} />
            {powder(p.k + 'S', p.speck, 1.7)}
          </g>
        ))}
        {POWDER.map((p) => <g key={p.k}>{powder(p.k + 'O', p.k === 'salt' ? INK : p.speck, p.r + 1)}{powder(p.k + 'G', p.fill, p.r - 0.4)}</g>)}
      </g>
      <path d={FLASK} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <motion.path d="M55 4 H95 V34 H126 V72 H24 V34 H55Z" fill={INK} initial={false} animate={closed ? { x: 0, y: 0, rotate: 0 } : { x: 34, y: -16, rotate: 24 }} transition={closed ? spring.pop : spring.snappy} style={{ transformBox: 'fill-box', transformOrigin: '100% 100%' }} />
    </motion.svg>
  )
}

// Wie süß? Der Griff trennt Fruktose und Glukose. Er stoppt da, wo der Darm nicht mehr mitkommt
function Sweet({ s, ratio, food }) {
  const box = useRef(), hold = useRef(false), at = s.f / s.all * 100, much = s.share > 0.45, few = s.share < 0.3, stop = s.f === s.max || s.f === s.min
  const put = (e) => {
    const r = box.current.getBoundingClientRect(), n = Math.max(s.min, Math.min(s.max, Math.round(s.all * (e.clientX - r.left) / r.width)))
    if (n !== s.f) { s.set(n); tick(n === s.max || n === s.min ? 14 : 3) }
  }
  const note = s.locked ? 'Schon eingefüllt. Zum Ändern Haken entfernen.'
    : much ? (stop ? 'Süßer verträgst du schlecht.' : 'Kann auf den Magen schlagen.')
      : few ? (stop ? 'Weniger Fruktose geht hier nicht.' : 'Wenig Fruktose, geht aber.')
        : s.f === s.auto ? 'Nach rechts wird es süßer.' : 'Das ist gut verträglich.'
  const off = (left, right) => <span style={{ position: 'absolute', left: left + '%', right: right + '%', top: 0, bottom: 0, background: 'rgba(255,255,255,.62)' }} />
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><span><strong>{s.f} g</strong> Fruktose</span><span><strong>{s.all - s.f} g</strong> Glukose</span></div>
      <div ref={box} role="slider" tabIndex={s.locked ? -1 : 0} aria-disabled={s.locked} aria-label="Süße: Fruktose je Flasche" aria-valuemin={s.min} aria-valuemax={s.max} aria-valuenow={s.f} aria-valuetext={`${s.f} g Fruktose, ${note}`}
        onKeyDown={(e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d && !s.locked) { e.preventDefault(); s.set(s.f + d) } }}
        onPointerDown={(e) => { if (s.locked) return; hold.current = true; e.currentTarget.setPointerCapture(e.pointerId); put(e) }} onPointerMove={(e) => hold.current && put(e)} onPointerUp={() => (hold.current = false)} onPointerCancel={() => (hold.current = false)}
        style={{ position: 'relative', height: 48, margin: '2px 0', cursor: s.locked ? 'default' : 'ew-resize', touchAction: 'pan-y', borderRadius: 20, opacity: s.locked ? 0.5 : 1, transition: 'opacity .2s' }}>
        <span style={{ position: 'absolute', left: 0, right: 0, top: 12, height: 24, borderRadius: 12, overflow: 'hidden', background: HONEY }}>
          <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: at + '%', background: YELLOW }} />
          {!s.locked && <>{off(0, 100 - s.min / s.all * 100)}{off(s.max / s.all * 100, 0)}</>}
        </span>
        {!s.locked && <span style={{ position: 'absolute', left: `calc(${at}% - 15px)`, top: 5, width: 30, height: 38, borderRadius: 15, background: INK, color: '#FFFFFF', display: 'grid', placeItems: 'center' }}><Icon d="M9 7v10M15 7v10" size={18} /></span>}
      </div>
      <p style={{ margin: 0, fontSize: 15, minHeight: 21, color: much || few ? INK : MUTED, fontWeight: much || few ? 600 : 400 }}>{!s.locked && `${food ? 'Mit Snacks' : 'Verhältnis'} ${ratio}. `}{note}</p>
    </div>
  )
}

function MixSheet({ v, onClose }) {
  const i = v.mixInfo, part = (head, text) => <><h3 style={{ margin: '22px 0 4px', fontSize: 18 }}>{head}</h3><p style={{ margin: 0, lineHeight: 1.45 }}>{text}</p></>
  return (
    <Over><Sheet title="So funktioniert dein Mix" onClose={onClose}>
      {part('Was hineinkommt', <>{i.nB > 1 ? 'Jede Flasche' : 'Deine Flasche'} bekommt {i.bottle} g Kohlenhydrate auf {i.ml} ml.{v.sweet.on && <> Dazu {i.salt} g Natrium, weil du es ausschwitzt.</>} {v.gapTitle}.</>)}
      {v.sweet.on && part('Warum zwei Zucker?', 'Maltodextrin wird im Körper zu Glukose. Sie und Fruktose nehmen verschiedene Wege durch den Darm. Zusammen kommt mehr Energie an.')}
      {v.sweet.on && part('Süßer oder weniger süß', 'Fruktose schmeckt deutlich süßer als Glukose. Schieb den Griff, wie du es magst. Er stoppt bei etwa 60 g Glukose pro Stunde und bei gleich viel Fruktose wie Glukose. Deine Snacks zählen dabei mit.')}
      <p style={{ margin: '22px 0 24px', fontSize: 15, color: MUTED }}>{v.sweet.on && <>Quellen: <Source href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807">Jeukendrup 2014</Source>, <Source href="https://pubmed.ncbi.nlm.nih.gov/26373645/">Rowlands u. a. 2015</Source></>}</p>
      <OutlineCta onClick={v.go.warum}>Ganze Herleitung ansehen</OutlineCta>
    </Sheet></Over>
  )
}

export function Mischen({ v }) {
  const [info, setInfo] = useState(false), [ready, setReady] = useState(v.mixDone), done = v.mixDone && ready, i = v.mixInfo
  const top = v.sweet.on ? 338 : 212, room = v.H - top - 100, stepH = Math.min(90, room / 4)
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#FFFFFF', color: INK, overflow: 'hidden' }}>
      <Bar onBack={v.go.plan}><RoundNav onClick={() => setInfo(true)} label="So funktioniert dein Mix" icon={ICON.info} /></Bar>
      <Title sub={i.nB > 1 ? 'Für jede deiner zwei Flaschen' : 'Für deine Flasche'}>Mischen</Title>
      {v.sweet.on && <div style={{ position: 'absolute', left: EDGE, right: EDGE, top: 204 }}><Sweet s={v.sweet} ratio={v.sugRatio} food={i.food} /></div>}
      <div style={{ position: 'absolute', left: 16, top }}><Bottle lv={v.lv} step={v.mixStep} order={v.mixOrder} height={Math.min(440, room)} onReady={setReady} /></div>
      <div style={{ position: 'absolute', left: 214, right: EDGE, top: top + 12, height: Math.min(440, room) - 12, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {v.steps.map((s, k) => {
          const water = s.amount === 'Wasser'
          return (
            <button className="wide" key={k} onClick={s.tap} aria-pressed={s.on} style={{ flex: 'none', height: stepH, border: 0, background: 'none', padding: 0, color: s.on ? MUTED : INK, font: `400 16px/1.35 ${FONT}`, textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, transition: 'color .2s, scale .32s var(--spring)' }}>
              <span><strong style={{ display: 'block', fontSize: 28, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{water ? i.ml + ' ml' : s.amount}</strong>{water ? 'Wasser' : s.name.split(',')[0]}</span>
              <Check on={s.on} size={28} />
            </button>
          )
        })}
      </div>
      <motion.div initial={false} animate={done ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }} transition={done ? spring.page : { duration: 0.1 }} style={{ position: 'absolute', left: EDGE, right: EDGE, bottom: 28, visibility: done ? 'visible' : 'hidden' }}>
        <Cta onClick={v.go.packen}>Weiter zum Packen</Cta>
      </motion.div>
      <AnimatePresence>{info && <MixSheet key="info" v={v} onClose={() => setInfo(false)} />}</AnimatePresence>
    </div>
  )
}

// Ein Teil fliegt im Bogen hoch und fällt dann hinter den Taschenrand. Zurück geht es denselben Weg
function PackItem({ i, tray, onLand }) {
  const calm = useReducedMotion(), at = [i.x, i.on ? i.y : tray], x = useMotionValue(at[0]), y = useMotionValue(at[1]), rotate = useMotionValue(0), z = useMotionValue(i.on ? 0 : 2), last = useRef(i.on)
  useEffect(() => {
    if (last.current === i.on || calm) { x.set(at[0]); y.set(at[1]); z.set(i.on ? 0 : 2); last.current = i.on; return }
    last.current = i.on
    const slot = i.on ? at[1] : y.get(), apex = slot - 122, runs = [], lean = Math.max(-16, Math.min(16, (at[0] - x.get()) * 0.12)), d = 0.52, turn = i.on ? 0.56 : 0.4
    z.set(i.on ? 3 : 0)
    runs.push(animate(x, at[0], { duration: d * 0.86, ease: [0.3, 0, 0.3, 1] }))
    runs.push(animate(y, [y.get(), apex, at[1]], { duration: d, times: [0, turn, 1], ease: [[0.2, 0.7, 0.4, 1], [0.6, 0, 0.9, 0.6]] }))
    runs.push(animate(rotate, [0, lean, 0], { duration: d, times: [0, turn, 1], ease: 'easeInOut' }))
    const flip = setTimeout(() => z.set(i.on ? 0 : 3), d * turn * 1000)
    const land = setTimeout(() => { onLand(i.on); tick(10); if (!i.on) z.set(2) }, d * 1000)
    return () => { runs.forEach((r) => r.stop()); clearTimeout(flip); clearTimeout(land) }
  }, [i.on, i.x, i.y, tray])
  return (
    <motion.button className="flat" onClick={i.toggle} aria-pressed={i.on} aria-label={i.label} style={{ position: 'absolute', left: 0, top: 0, x, y, rotate, zIndex: z, width: 62, height: 104, border: 0, background: 'none', padding: 0, cursor: 'pointer' }}>
      <Food item={i} w={62} h={104} />
    </motion.button>
  )
}

export function Packen({ v }) {
  const bump = useMotionValue(0), calm = useReducedMotion(), tray = v.H - 206
  const lift = Math.min(0, Math.max(0, 844 - v.H) * 0.25 - 44) // auf kleinen Displays rücken Trikot und Taschen nach oben
  const onLand = (inn) => { if (inn && !calm) animate(bump, [0, 5, -1.5, 0], { duration: 0.3, ease: 'easeOut' }) }
  const pocket = { position: 'absolute', pointerEvents: 'none', zIndex: 1, y: bump }
  const back = { position: 'absolute', left: 0, top: 150 - lift, width: 390, height: 400, y: bump }
  return (
    <div style={{ position: 'absolute', inset: 0, background: INK, color: '#FFFFFF', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: '50%', marginLeft: -195, width: 390, top: 0, bottom: 0, isolation: 'isolate' }}>
        {v.rad && (
          <motion.svg aria-hidden="true" viewBox="0 0 390 400" style={back}>
            <path d="M143 22 C160 38 230 38 247 22 L286 38 C306 48 322 80 334 134 L292 150 L286 122 L290 372 L100 372 L104 122 L98 150 L56 134 C68 80 84 48 104 38 Z" fill={YELLOW} />
            <path d="M143 22 C160 38 230 38 247 22 L252 30 C232 50 158 50 138 30 Z" fill="#FFFFFF" />
            <path d="M195 44 V256" stroke={INK} strokeWidth={2} opacity="0.25" />
            <path d="M101 256 H289" stroke={INK} strokeWidth={2.5} />
          </motion.svg>
        )}
        {v.berg && (
          <motion.svg aria-hidden="true" viewBox="0 0 390 400" style={back}>
            <path d="M150 40 C150 4 240 4 240 40" fill="none" stroke="#FFFFFF" strokeWidth={12} />
            <path d="M100 96 C100 48 130 34 195 34 C260 34 290 48 290 96 V356 C290 372 280 380 264 380 H126 C110 380 100 372 100 356Z" fill={YELLOW} />
            <path d="M100 128 C140 150 250 150 290 128" fill="none" stroke={INK} strokeWidth={2.5} />
            <path d="M195 142 V176" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          </motion.svg>
        )}
        {v.lauf && (
          <motion.svg aria-hidden="true" viewBox="0 0 390 400" style={back}>
            <path d="M118 34 C150 14 240 14 272 34 L236 42 C214 32 176 32 154 42Z" fill="#FFFFFF" />
            <path d="M118 32 C112 78 84 92 84 140 V360 H182 V130 C172 104 158 76 156 40Z M272 32 C278 78 306 92 306 140 V360 H208 V130 C218 104 232 76 234 40Z" fill={YELLOW} />
            <path d="M182 158 H208 M182 268 H208" stroke="#FFFFFF" strokeWidth={9} />
          </motion.svg>
        )}
        {v.items.map((i) => <PackItem key={i.id} i={{ ...i, y: i.on ? i.y - lift : i.y }} tray={tray} onLand={onLand} />)}
        {v.rad && (
          <motion.svg aria-hidden="true" viewBox="0 0 190 78" style={{ ...pocket, left: 100, top: 444 - lift, width: 190, height: 78 }}>
            <path d="M0 0 C20 6 42 6 62 0 C84 6 106 6 128 0 C148 6 170 6 190 0 V78 H0Z" fill={YELLOW} />
            <path d="M0 0 C20 6 42 6 62 0 C84 6 106 6 128 0 C148 6 170 6 190 0 M62 0 V78 M128 0 V78" fill="none" stroke={INK} strokeWidth={2.5} />
          </motion.svg>
        )}
        {v.berg && (
          <motion.svg aria-hidden="true" viewBox="0 0 390 172" style={{ ...pocket, left: 0, top: 368 - lift, width: 390, height: 172 }}>
            <path d="M116 60 Q195 70 274 60 V136 Q274 150 260 150 H130 Q116 150 116 136Z" fill={YELLOW} stroke={INK} strokeWidth={2.5} />
            <path d="M38 22 Q72 30 104 22 V120 Q104 136 88 136 H54 Q38 136 38 120Z M286 22 Q318 30 352 22 V120 Q352 136 336 136 H302 Q286 136 286 120Z" fill={YELLOW} stroke={INK} strokeWidth={2.5} />
          </motion.svg>
        )}
        {v.lauf && (
          <motion.svg aria-hidden="true" viewBox="0 0 390 172" style={{ ...pocket, left: 0, top: 340 - lift, width: 390, height: 172 }}>
            <path d="M84 0 Q133 10 182 0 V52 H84Z M208 0 Q257 10 306 0 V52 H208Z M84 102 Q133 112 182 102 V170 H84Z M208 102 Q257 112 306 102 V170 H208Z" fill={YELLOW} />
            <path d="M84 0 Q133 10 182 0 M208 0 Q257 10 306 0 M84 52 H182 M208 52 H306 M84 102 Q133 112 182 102 M208 102 Q257 112 306 102" fill="none" stroke={INK} strokeWidth={2.5} />
          </motion.svg>
        )}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 40, height: 54, display: 'grid', gridTemplateColumns: v.trayCols, padding: '0 12px', textAlign: 'center', fontSize: v.traySize, lineHeight: 1.35 }}>
          {v.items.map((i) => (
            <span key={i.id} onClick={i.toggle} aria-hidden="true" style={{ color: i.ink, whiteSpace: 'nowrap', cursor: 'pointer', transition: 'color .2s' }}><strong>{i.short}</strong><br />{i.g}</span>
          ))}
        </div>
        <AnimatePresence initial={false}>
          {v.packDone && (
            <motion.div key="cta" initial={{ y: 26, opacity: 0 }} animate={{ y: 0, opacity: 1, transition: { ...spring.page, delay: 0.5 } }} exit={{ opacity: 0, transition: fadeOut }} style={{ position: 'absolute', left: EDGE, width: 390 - 2 * EDGE, top: tray + 18, zIndex: 4 }}>
              <Cta onClick={v.go.fahrt} tone="yellow">Weiter zum Fahrplan</Cta>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div style={{ position: 'relative', zIndex: 5 }}><Bar onBack={v.go.plan} tone="dark" /><Title tone="dark" sub={v.packSub}>{v.packTitle}</Title></div>
    </div>
  )
}

export function Fahrplan({ v }) {
  const chart = useRef(), hold = useRef(false), lastEvent = useRef(null), calm = useReducedMotion(), grow = useMotionValue(calm ? 390 : 0)
  // Die Kurve lässt sich auch direkt anfassen, nicht nur der Regler darunter
  const scrub = (e) => { const r = chart.current.getBoundingClientRect(), t = Math.round((e.clientX - r.left) / r.width * v.durMin / 5) * 5; v.setT({ target: { value: Math.max(0, Math.min(v.durMin, t)) } }) }
  const passed = v.events.filter((e) => e.m <= v.t).length
  useEffect(() => { if (lastEvent.current != null && lastEvent.current !== passed) tick(8); lastEvent.current = passed }, [passed])
  useEffect(() => { if (!calm) { const a = animate(grow, 390, { duration: 0.7, ease: easeOut, delay: 0.12 }); return () => a.stop() } }, [])
  const small = v.H < 780
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: '#FFFFFF', color: INK }}>
      <Bar onBack={v.go.plan} />
      <Title>Fahrplan</Title>
      <div style={{ flex: 1, minHeight: 0, padding: `20px ${EDGE}px 28px`, display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ margin: 0, fontSize: 64, lineHeight: 1.05, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.05em' }}>
          <span style={{ font: `400 16px ${FONT}`, letterSpacing: 0, display: 'block', color: MUTED }}>Unterwegs nach</span>
          {v.clock}<span style={{ fontSize: 32, letterSpacing: 0 }}> h</span>
        </h2>
        <p style={{ margin: '8px 0 0', fontSize: 24, lineHeight: 1.2, fontWeight: 700 }}>{v.nowText}</p>
        <p style={{ margin: '4px 0 0', fontSize: 16, color: MUTED }}>{v.eaten} von {v.sum} g gegessen und getrunken</p>
        <svg ref={chart} aria-hidden="true" viewBox="0 36 390 140" preserveAspectRatio="none"
          onPointerDown={(e) => { hold.current = true; e.currentTarget.setPointerCapture(e.pointerId); scrub(e) }} onPointerMove={(e) => hold.current && scrub(e)} onPointerUp={() => (hold.current = false)} onPointerCancel={() => (hold.current = false)}
          style={{ flex: 'none', display: 'block', width: `calc(100% + ${2 * EDGE}px)`, height: small ? 90 : 130, margin: `8px 0 0 -${EDGE}px`, cursor: 'ew-resize', touchAction: 'pan-y' }}>
          <defs>
            <clipPath id="done"><rect x="0" y="0" width={v.tx} height="200" /></clipPath>
            <clipPath id="grow"><motion.rect x="0" y="0" width={grow} height="200" /></clipPath>
          </defs>
          <g clipPath="url(#grow)">
            <path d={v.area} fill={GREY} />
            <path d={v.area} fill={YELLOW} clipPath="url(#done)" />
            <path d={v.line} fill="none" stroke={INK} strokeWidth={2.5} />
          </g>
          <motion.g initial={calm ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45, duration: 0.2 }}>
            <path d={v.needle} stroke={INK} strokeWidth={2.5} />
            <ellipse cx={v.tx} cy={v.ty} rx="9" ry={small ? 12 : 9} fill={INK} />
          </motion.g>
        </svg>
        <input type="range" aria-label="Zeitpunkt unterwegs" min="0" max={v.durMin} step="5" value={v.t} onChange={v.setT} style={{ flex: 'none', display: 'block', width: '100%', height: 44, margin: 0, cursor: 'pointer' }} />
        <div className="scroll" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          {v.events.map((e, i) => (
            <button className="wide" key={i} onClick={e.jump} style={{ flex: 'none', height: v.rowH, display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr) auto', alignItems: 'center', border: 0, background: 'none', padding: 0, color: e.color, font: `${e.weight} 16px ${FONT}`, textAlign: 'left', cursor: 'pointer', transition: 'color .2s, font-weight .2s, scale .32s var(--spring)' }}>
              <span>{e.clock}</span><span>{e.name}</span><span>{e.amount}</span>
            </button>
          ))}
        </div>
        <Cta onClick={v.openSend} style={{ marginTop: 12 }}>{v.sentOk ? v.sentText : `An ${v.dev} senden`}</Cta>
      </div>
    </div>
  )
}

// Der Kopf hat keine eigene Farbe: Er zeigt den Abschnitt, der gerade unter ihm durchläuft.
// Knöpfe, Uhrzeit und Akku wechseln ihren Ton, sobald die Kante des Abschnitts bei ihnen ankommt.
const GROUND = { yellow: YELLOW, dark: INK, light: '#FFFFFF' }
export function Herleitung({ v }) {
  const head = useRef(null), list = useRef(null), bar = useRef(false), [tone, setTone] = useState('yellow')
  const follow = () => {
    const h = head.current.offsetHeight, parts = [...list.current.querySelectorAll('[data-ground]')].map((el) => ({ g: el.dataset.ground, y: h + el.offsetTop - list.current.scrollTop }))
    const at = (y) => parts.reduce((hit, p, i) => (i === 0 || p.y <= y ? p : hit)).g
    head.current.style.background = `linear-gradient(${parts.flatMap((p, i) => [`${GROUND[p.g]} ${i ? p.y : -9999}px`, `${GROUND[p.g]} ${parts[i + 1]?.y ?? 9999}px`]).join(', ')})`
    setTone(at(70))
    const dark = at(20) === 'dark'
    if (dark !== bar.current) { bar.current = dark; v.setBarDark(dark) }
  }
  useLayoutEffect(() => { v.setBarDark(false); follow() }, [])
  return (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: '#FFFFFF' }}>
        <div ref={head} style={{ flex: 'none', paddingBottom: 12, background: YELLOW, color: tone === 'dark' ? '#FFFFFF' : INK }}>
          <Bar onBack={v.go.plan} tone={tone}><Pill onClick={v.openAsk} tone={tone}>Nachfragen</Pill></Bar>
        </div>
        <div ref={list} onScroll={follow} className="scroll" style={{ position: 'relative', flex: 1, minHeight: 0, background: '#FFFFFF' }}>
          <div data-ground="yellow" style={{ background: YELLOW, padding: `12px ${EDGE}px 40px` }}>
            <h1 style={{ margin: '0 0 28px', fontSize: 30, ...HEAD }}>Herleitung</h1>
            <h2 style={{ margin: 0, fontSize: 20, lineHeight: 1.2, fontWeight: 700 }}>So viele Kohlenhydrate</h2>
            <p style={{ margin: 0, fontSize: 64, lineHeight: 1, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.05em', whiteSpace: 'nowrap', marginTop: 8 }}>
              {v.need} g
            </p>
            <div style={{ marginTop: 18, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <Term value={`${v.rate} g/h`}>bei „{v.lvlName}“ und dieser Dauer</Term>
              <Op>×</Op>
              <Term value={`${v.durDe} h`}>so lange bist du unterwegs</Term>
            </div>
            <h3 style={{ margin: 0, fontSize: 18, lineHeight: 1.2, fontWeight: 700, marginTop: 34 }}>Warum {v.rate} g pro Stunde?</h3>
            <div role="img" aria-label="Gramm pro Stunde je Intensität bei deiner Dauer" style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {v.rateBars.map((r, idx) => (
                <div
                  key={idx}
                  style={{ height: 34, display: 'grid', gridTemplateColumns: '96px minmax(0, 1fr) 48px', alignItems: 'center', fontSize: 16, fontWeight: r.fw }}
                >
                  <span>{r.name}</span>
                  <span style={{ height: '100%' }}>
                    <motion.span initial={{ width: 34 }} whileInView={{ width: r.w }} viewport={{ once: true }} transition={{ ...spring.page, delay: 0.12 + idx * 0.05 }} style={{ display: 'block', boxSizing: 'border-box', height: '100%', border: `2.5px solid ${INK}`, borderRadius: 17, background: r.bg }} />
                  </span>
                  <span style={{ textAlign: 'right' }}>{r.g}</span>
                </div>
              ))}
            </div>
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>{v.rateNote}</p>
            {v.sumDiff && <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>{v.sumNote}</p>}
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>Auch die Dauer zählt: Auf kurzen Touren reichen deine Speicher länger.</p>
            {v.hasSug && (
              <>
                <h3 style={{ margin: '34px 0 14px', fontSize: 18, lineHeight: 1.2, fontWeight: 700 }}>Glukose und Fruktose, {v.sugRatio}</h3>
                <Sugar g={v.sug.g} f={v.sug.f} w={v.sug.w} label={v.sug.label} h={34} />
                <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>
                  {v.sugNote} Ideal sind etwa zwei Teile Glukose auf einen Teil Fruktose. Stärke und Maltodextrin zählen als Glukose, Haushaltszucker je zur Hälfte.
                </p>
              </>
            )}
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>
              <strong>Dein Gewicht zählt hier nicht.</strong> Die Menge hängt daran, was dein Darm aufnehmen kann, und das ist bei großen und kleinen Menschen ähnlich.
            </p>
          </div>
          <div data-ground="dark" style={{ background: INK, color: '#FFFFFF', padding: `40px ${EDGE}px 44px` }}>
            <h2 style={{ margin: 0, fontSize: 20, lineHeight: 1.2, fontWeight: 700 }}>So viel Wasser</h2>
            <p style={{ margin: 0, fontSize: 64, lineHeight: 1, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.05em', whiteSpace: 'nowrap', marginTop: 8 }}>
              ≈ {v.litres} l
            </p>
            <div style={{ marginTop: 20, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Term value={`${v.lost} l`} est="1">
                schwitzt du aus
              </Term>
              <Op>−</Op>
              <Term value={`${v.spare} l`}>darf dir am Ende fehlen</Term>
            </div>
            <div role="img" aria-label={v.barLabel} style={{ marginTop: 24, height: 62, display: 'flex', border: '2.5px solid #FFFFFF', fontSize: 16, fontWeight: 700 }}>
              <span
                style={{
                  width: v.drinkW,
                  background: '#FFFFFF',
                  color: INK,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 14,
                  boxSizing: 'border-box',
                  whiteSpace: 'nowrap',
                  transition: 'width .5s var(--spring)',
                }}
              >
                Trinken
              </span>
              <span
                style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', paddingLeft: 14, whiteSpace: 'nowrap', overflow: 'hidden' }}
              >
                Reserve
              </span>
            </div>
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>
              Alles sofort zu ersetzen, ist weder nötig noch angenehm. Bis etwa 2&nbsp;% deines Gewichts darfst du verlieren, ohne merklich langsamer zu werden. Bei{' '}
              {v.kg} kg sind das {v.limit}&nbsp;l. {v.limitNote}
            </p>
            <label htmlFor="temp" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, fontSize: 18, fontWeight: 700 }}>
              <span>Und bei anderem Wetter?</span>
              <span><Roll value={v.wiT} /> °C</span>
            </label>
            <input
              id="temp"
              className="onink"
              type="range"
              min="0"
              max="36"
              step="1"
              value={v.wiT}
              onChange={v.setWi}
              style={{ display: 'block', width: '100%', height: 44, margin: 0, accentColor: INK, cursor: 'pointer' }}
            />
            <p style={{ margin: 0, fontSize: 16 }}>{v.wiText}</p>
          </div>
          {v.hasMix && (
            <div data-ground="light" style={{ padding: `40px ${EDGE}px 0` }}>
              <h2 style={{ margin: 0, fontSize: 20, lineHeight: 1.2, fontWeight: 700 }}>So stark ist dein Mix</h2>
              <div style={{ marginTop: 14, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <Term value={`${v.bottle} g`}>Kohlenhydrate</Term>
                <Op>auf</Op>
                <Term value={`${v.ml} ml`}>Wasser</Term>
                <Op>=</Op>
                <Term value={`${v.conc} %`}>Stärke</Term>
              </div>
              <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>
                Zwischen 3 und 8 % kommt ein Getränk am schnellsten durch den Magen. Was nicht mehr in die Flasche passt, isst du als Riegel, Gel oder Banane.{' '}
                {v.saltNote}
              </p>
            </div>
          )}
          <div data-ground="light" style={{ padding: `40px ${EDGE}px 0` }}>
            <h2 style={{ margin: 0, fontSize: 20, lineHeight: 1.2, fontWeight: 700 }}>Wie genau ist das?</h2>
            <p style={{ margin: '6px 0 0', fontSize: 32, ...HEAD }}>{v.accText}</p>
            <div style={{ marginTop: 14, display: 'flex', gap: 4 }}>
              {v.acc.map((a, idx) => (
                <span key={idx} style={{ flex: 1, height: 10, background: a.bg }} />
              ))}
            </div>
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>{v.accNote}</p>
            <h3 style={{ margin: '26px 0 0', fontSize: 18 }}>Schweißrate selbst messen</h3>
            <ol style={{ margin: '10px 0 0', padding: '0 0 0 22px', fontSize: 16, lineHeight: 1.5 }}>
              <li>Wieg dich ohne Kleidung direkt vor einer Stunde Training.</li>
              <li>Merk dir, wie viel du dabei trinkst.</li>
              <li>Wieg dich danach wieder. Der Unterschied plus das Getrunkene ist deine Schweißrate.</li>
            </ol>
            <OutlineCta onClick={v.toSweat} style={{ marginTop: 18 }}>Eigenen Wert eintragen</OutlineCta>
            <h3 style={{ margin: '30px 0 0', fontSize: 16 }}>Quellen</h3>
            <p style={{ margin: '6px 0 0', fontSize: 16, lineHeight: 1.5 }}>
              <Source href="https://pubmed.ncbi.nlm.nih.gov/26917108/">Thomas u. a. 2016</Source>: Kohlenhydrate nach Dauer, Trinkmenge, Natrium
              <br />
              <Source href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807">Jeukendrup 2014</Source>: Zuckerarten, Gewicht spielt keine Rolle
              <br />
              <Source href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5634236">McDermott u. a. 2017</Source>: Schweißrate messen, 2&nbsp;%, Konzentration
            </p>
            <div style={{ height: v.warumPad }} />
          </div>
        </div>
      </div>
  )
}
