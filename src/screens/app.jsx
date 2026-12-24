// Startseite, Hauptmenü und Rückmeldung nach der Tour
import { AnimatePresence, motion, animate, useEffect, useRef, useState, useReducedMotion, spring, easeOut, fadeIn, fadeOut, tick, HEAD, ICON, Icon, Roll, Approx, Cta, OutlineCta, Switch, Food, FigureShape, Bar, Top, Row } from '../ui.jsx'
import { INK, YELLOW, PAPER, MUTED, NIGHT, EDGE, FONT } from '../tokens.js'
import { StockBar, NoHit } from './planen.jsx'

let arrived = false // die Anfahrt läuft einmal je Besuch, nicht bei jedem Wechsel auf Start

// Die Figur rollt beim ersten Öffnen über die Hügel an ihren Platz
function HeroRide({ v }) {
  const calm = useReducedMotion(), END = 212, [p, setP] = useState(() => (arrived || calm ? null : 0))
  useEffect(() => {
    arrived = true
    if (p == null) return
    const run = animate(0, 1, { duration: 1.5, ease: [0.25, 0.4, 0.2, 1], delay: 0.15, onUpdate: setP, onComplete: () => setP(null) })
    return () => run.stop()
  }, [])
  const { i, kind } = v.hero, end = v.y(END), x = p == null ? END : -60 + p * (END + 60), cl = (n) => Math.max(1, Math.min(389, n))
  const tilt = p == null ? 0 : Math.atan2(v.y(cl(x + 14)) - v.y(cl(x - 14)), 28) * 40 * Math.min(1, (1 - p) * 4)
  const foot = { rad: 96, lauf: 89, berg: 88, ski: 92 }[kind], f = v.figure(i, kind, p == null ? null : (p - 1) * 15 + (kind === 'rad' ? 1.05 : 0))
  return <g transform={`translate(${x.toFixed(1)} ${(p == null ? end : v.y(cl(x))).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(.767) translate(-60 ${-foot})`}><FigureShape f={{ ...f, ground: 'M0 0' }} dark /></g>
}

export function Start({ v }) {
  const row = { flex: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, width: '100%', border: 0, background: 'none', padding: 0, color: 'inherit', font: `400 16px/1.4 ${FONT}`, textAlign: 'left', cursor: 'pointer' }
  const hero = Math.max(v.done ? 470 : 380, Math.min(484, v.H - 236 - (v.cardOn ? 86 : 0)))
  return (
    <div className="scroll" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'relative', flex: 'none', height: hero, background: INK, color: '#FFFFFF', boxSizing: 'border-box', padding: `56px ${EDGE}px 0`, overflow: 'hidden' }}>
        <p style={{ margin: 0, fontSize: 16, color: '#C3CADB' }}>{v.heroTop}</p>
        <h1 style={{ margin: '10px 0 0', fontSize: 32, ...HEAD }}>{v.heroTitle}</h1>
        {v.done && (
          <>
            <p style={{ margin: '18px 0 0', display: 'flex', alignItems: 'center', gap: 14 }}>
              <strong style={{ fontSize: 52, lineHeight: 1, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.04em', color: YELLOW }}>{v.sum} g</strong>
              <span><Approx size={32}>{v.litres} l</Approx></span>
            </p>
            <p style={{ margin: '10px 0 0', fontSize: 16 }}>{v.openTasks}</p>
          </>
        )}
        {v.open && <p style={{ margin: '14px 0 0', fontSize: 16 }}>{v.draftLine}</p>}
        <svg aria-hidden="true" viewBox="0 0 390 200" preserveAspectRatio="xMidYMax slice" style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: 200, display: 'block', overflow: 'visible' }}>
          <path d={v.area} fill={NIGHT} />
          <path d={v.line} fill="none" stroke={YELLOW} strokeWidth={3} />
          <HeroRide v={v} />
        </svg>
        <button className="wide" onClick={v.empty ? v.fresh : v.heroGo} style={{ position: 'absolute', left: EDGE, right: v.heroR, bottom: 24, height: 60, border: 0, borderRadius: 30, background: YELLOW, color: INK, font: `700 18px ${FONT}`, cursor: 'pointer' }}>{v.heroCta}</button>
        {v.open && (
          <button onClick={v.askDelDraft} aria-label="Entwurf löschen" style={{ boxSizing: 'border-box', position: 'absolute', right: EDGE, bottom: 24, width: 60, height: 60, border: 0, borderRadius: 30, background: INK, color: '#FFFFFF', padding: 18, cursor: 'pointer' }}>
            <Icon d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" w={2.2} />
          </button>
        )}
      </div>
      {v.cardOn && (
        <button className="row" onClick={v.cardGo} style={{ flex: 'none', border: 0, background: PAPER, color: INK, padding: `12px ${EDGE}px 14px`, font: `400 16px/1.35 ${FONT}`, textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>
            <strong style={{ fontSize: 18 }}>{v.cardTitle}</strong><br />{v.cardNote}
            <span style={{ display: 'flex', gap: 3, marginTop: 10, width: 150 }}>{v.cardBars.map((b, i) => <span key={i} style={{ flex: 1, boxSizing: 'border-box', height: 8, border: `1.5px solid ${INK}`, borderRadius: 4, background: b.bg }} />)}</span>
          </span>
          <Icon className="go" d="M9 5l7 7-7 7" />
        </button>
      )}
      <div style={{ flex: '1 0 auto', padding: `8px ${EDGE}px 96px`, display: 'flex', flexDirection: 'column' }}>
        <button className="wide" onClick={v.fresh} style={{ ...row, height: 68 }}><strong style={{ fontSize: 18 }}>Neue Tour planen</strong><Icon d="M12 5v14M5 12h14" /></button>
        <button className="wide" onClick={v.fbOpen} style={{ ...row, height: 84 }}>
          <span><strong style={{ display: 'block', fontSize: 18 }}>{v.fbRow}</strong><span style={{ color: MUTED }}>{v.fbRowNote}</span></span>
          <Icon className="go" d="M9 5l7 7-7 7" />
        </button>
      </div>
    </div>
  )
}

export function Plaene({ v }) {
  return (
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }}>
        <Top title="Pläne" />
        <div className="scroll" style={{ flex: 1, minHeight: 0, padding: '20px 0 116px' }}>
          {v.planRows.map((p, idx) => (
            <button className="wide"
              key={idx}
              onClick={p.go}
              style={{
                boxSizing: 'border-box',
                width: '100%',
                marginBottom: 4,
                border: 0,
                background: YELLOW,
                color: INK,
                padding: `24px ${EDGE}px`,
                font: `400 16px/1.35 ${FONT}`,
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>
                {p.when}
                <strong style={{ display: 'block', margin: '4px 0', fontSize: 40, lineHeight: 1.1, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.03em' }}>
                  {p.sum} g
                </strong>
                {p.line}
              </span>
              <Icon className="go" d="M9 5l7 7-7 7" />
            </button>
          ))}
          {v.hasDraft && (
            <>
              <h2 style={{ margin: 0, padding: `24px ${EDGE}px 10px`, fontSize: 16 }}>Entwürfe</h2>
              {v.draftRows.map((d, idx) => (
                <div key={idx} style={{ marginBottom: 4, background: PAPER, display: 'flex', alignItems: 'center', paddingRight: 10 }}>
                  <button className="wide"
                    onClick={d.go}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      border: 0,
                      background: 'none',
                      color: INK,
                      padding: `14px 0 16px ${EDGE}px`,
                      font: `400 16px/1.35 ${FONT}`,
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <strong style={{ fontSize: 18 }}>{d.name}</strong>
                    <br />
                    {d.note}
                    <span style={{ display: 'flex', gap: 3, marginTop: 10, width: 150 }}>
                      {d.bars.map((b, idx) => (
                        <span key={idx} style={{ flex: 1, boxSizing: 'border-box', height: 8, border: '1.5px solid #141D38', borderRadius: 4, background: b.bg }} />
                      ))}
                    </span>
                  </button>
                  <button
                    onClick={d.del}
                    aria-label={d.label}
                    style={{ width: 44, height: 44, border: 0, background: 'none', padding: 10, color: 'inherit', cursor: 'pointer', flex: 'none' }}
                  >
                    <Icon d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" w={2.2} size={24} />
                  </button>
                </div>
              ))}
            </>
          )}
          <div style={{ padding: `28px ${EDGE}px 0` }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>Bisher</h2>
            {v.past.map((o, idx) => (
              <div key={idx} style={{ minHeight: 72, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <span>
                  <strong style={{ display: 'block', fontSize: 18 }}>{o.day}</strong>
                  <span style={{ color: MUTED }}>{o.tour}</span>
                </span>
                <strong style={{ fontSize: 20, whiteSpace: 'nowrap' }}>{o.g} g</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
  )
}

export function Vorrat({ v }) {
  const first = useRef(true)
  useEffect(() => { first.current = false }, [])
  const line = { display: 'flex', alignItems: 'center', gap: 16, width: '100%', minHeight: 72, boxSizing: 'border-box', padding: `6px ${EDGE}px`, border: 0, background: 'none', color: INK, font: `400 16px/1.35 ${FONT}`, textAlign: 'left' }
  const text = (r) => <><Food item={r} w={32} h={54} /><span style={{ flex: 1, minWidth: 0 }}><strong style={{ display: 'block', fontSize: 18 }}>{r.name}</strong><span style={{ color: MUTED }}>{r.note}</span></span><strong><Roll value={r.left} /></strong></>
  return (
    <div className="scroll" style={{ position: 'absolute', inset: 0, background: '#FFFFFF', color: INK }}>
      <div style={{ padding: `48px ${EDGE}px 0` }}><StockBar v={v} title={<h1 style={{ flex: 1, margin: 0, fontSize: 32, ...HEAD }}>Vorrat</h1>} /></div>
      <div style={{ position: 'sticky', top: 0, zIndex: 2, background: '#FFFFFF', padding: `20px ${EDGE}px 12px` }}><Switch options={v.cats} h={48} /></div>
      {v.groups.map((g) => (
        <motion.section key={v.cat + g.name} initial={first.current ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={fadeIn} style={{ paddingBottom: 20 }}>
          <h2 style={{ margin: 0, padding: `8px ${EDGE}px 4px`, fontSize: 15, fontWeight: 400, color: MUTED }}>{g.name}</h2>
          {g.rows.map((r) => (r.prod
            ? <button className="row" key={r.name} onClick={r.detail} style={{ ...line, background: '#FFFFFF', paddingRight: EDGE - 4, cursor: 'pointer' }}>{text(r)}<Icon className="go" d={ICON.go} size={22} /></button>
            : <div key={r.name} style={line}>{text(r)}</div>))}
        </motion.section>
      ))}
      {v.nohit && <NoHit v={v} />}
      <div style={{ height: 96 }} />
    </div>
  )
}

export function Profil({ v }) {
  return (
    <div className="scroll" style={{ position: 'absolute', inset: 0, background: '#FFFFFF', color: INK, display: 'flex', flexDirection: 'column' }}>
      <Top title="Profil"><p style={{ margin: '10px 0 0', lineHeight: 1.35, color: MUTED }}>≈ heißt geschätzt. Tippen zum Ändern.</p></Top>
      <div style={{ padding: '20px 0 104px', flex: '1 0 auto', display: 'flex', flexDirection: 'column' }}>
        {v.data.map((d) => (
          <Row key={d.name} name={d.name} note={d.why} onClick={d.open} label={d.label} grow>
            <span style={{ whiteSpace: 'nowrap', color: MUTED }}><strong style={{ fontSize: 24, letterSpacing: '-0.02em', color: INK }}><Roll value={d.v} /></strong> {d.unit}</span>
          </Row>
        ))}
        <Row name="Sportarten" note={v.mineText} onClick={v.openSports} grow />
        {v.stale && <Cta onClick={v.recalc} style={{ width: 'auto', margin: `12px ${EDGE}px 0` }}>Plan mit neuen Werten berechnen</Cta>}
      </div>
    </div>
  )
}

const BIG = { fontSize: 60, color: YELLOW, lineHeight: 1, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.05em', whiteSpace: 'nowrap' }

// Die Antwort färbt sich erst, dann geht es weiter. So sieht man, was man getroffen hat
function Answers({ v }) {
  const [hit, setHit] = useState(null), timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  const pick = (a, i) => { if (hit != null) return; setHit(i); tick(8); timer.current = setTimeout(a.pick, 240) }
  return v.answers.map((a, i) => {
    const on = hit == null ? a.on : hit === i
    return (
      <button className="flat" key={a.name} onClick={() => pick(a, i)} aria-pressed={on} style={{ flex: 1, minHeight: 0, border: 0, padding: `0 ${EDGE}px`, background: on ? INK : '#FFFFFF', color: on ? '#FFFFFF' : INK, font: `400 16px/1.3 ${FONT}`, textAlign: 'left', cursor: 'pointer', transition: 'background-color .14s, color .14s' }}>
        <strong style={{ display: 'block', fontSize: 24 }}>{a.name}</strong>{v.fb1 && <span style={{ color: on ? '#C3CADB' : MUTED }}>{a.desc}</span>}
      </button>
    )
  })
}

export function NachDerTour({ v }) {
  const step = v.fbEnd ? 2 : v.fb1 ? 1 : 0, last = useRef(step), dir = useRef(1)
  if (last.current !== step) { dir.current = step > last.current ? 1 : -1; last.current = step }
  const slide = { custom: dir.current, variants: { enter: (d) => ({ x: d * 56, opacity: 0 }), in: { x: 0, opacity: 1, transition: { x: spring.page, opacity: { duration: 0.18, delay: 0.05 } } }, out: (d) => ({ x: d * -40, opacity: 0, transition: fadeOut }) }, initial: 'enter', animate: 'in', exit: 'out' }
  return (
    <div style={{ position: 'absolute', inset: 0, background: INK, color: '#FFFFFF', overflow: 'hidden' }}>
      <Bar onBack={v.fbBack} tone="dark">{v.fbAsk && <span style={{ color: '#C3CADB' }}>{v.fbStep}</span>}</Bar>
      <motion.div initial={false} animate={{ y: v.fbEnd ? '100%' : '0%' }} transition={spring.page} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: v.H - 366, background: '#FFFFFF', overflow: 'hidden' }}>
        <AnimatePresence initial={false} custom={dir.current}>
          {v.fbAsk && <motion.div key={step} {...slide} style={{ position: 'absolute', inset: 0, top: 16, bottom: 28, display: 'flex', flexDirection: 'column' }}><Answers v={v} /></motion.div>}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence initial={false} custom={dir.current}>
        {v.fbAsk ? (
          <motion.div key={step} {...slide} style={{ position: 'absolute', left: EDGE, right: EDGE, top: 124 }}>
            <h1 style={{ margin: 0, height: 72, fontSize: 32, ...HEAD }}>{v.fbTitle}</h1>
            <p style={{ margin: '36px 0 0', color: '#C3CADB' }}>{v.fb0 ? 'Dein Plan am Sonntag' : 'So viel hattest du am Sonntag'}</p>
            <p style={{ margin: '8px 0 0', display: 'flex', alignItems: 'baseline', gap: 20 }}>
              {v.fb0 ? <><strong style={BIG}>165 g</strong><Approx size={28}>0,9 l</Approx></> : <><strong style={BIG}>60 g</strong><strong style={{ fontSize: 24 }}>pro Stunde</strong></>}
            </p>
          </motion.div>
        ) : (
          <motion.div key="end" {...slide} className="scroll" style={{ position: 'absolute', left: 0, right: 0, top: 92, bottom: 0, padding: `32px ${EDGE}px 28px`, display: 'flex', flexDirection: 'column' }}>
            <h1 style={{ margin: '0 0 10px', fontSize: 32, ...HEAD }}>{v.fbTitle}</h1>
            {v.fbOut.map((o, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring.page, delay: 0.15 + i * 0.08 }} style={{ padding: v.H < 800 ? '12px 0 2px' : '20px 0 6px' }}>
                <p style={{ margin: 0, color: '#C3CADB' }}>{o.name}</p>
                <p style={{ margin: '2px 0 0', fontSize: 52, lineHeight: 1.1, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.04em', whiteSpace: 'nowrap' }}>{o.v}<span style={{ fontSize: 24, letterSpacing: 0 }}> {o.unit}</span></p>
                <p style={{ margin: '4px 0 0', fontSize: 16, lineHeight: 1.4 }}>{o.note}</p>
              </motion.div>
            ))}
            <div style={{ marginTop: 'auto', paddingTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {v.stale && <Cta tone="yellow" onClick={v.recalc}>{v.staleCta}</Cta>}
              {v.stale ? <OutlineCta onClick={v.go.start} style={{ background: NIGHT, color: '#FFFFFF' }}>Fertig</OutlineCta> : <Cta tone="yellow" onClick={v.go.start}>Fertig</Cta>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function TabBar({ v }) {
  const at = Math.max(0, v.tabs.findIndex((t) => t.cur === 'page'))
  return (
    <motion.nav aria-label="Hauptmenü" initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100, transition: { duration: 0.18, ease: 'easeIn' } }} transition={spring.page}
      style={{ position: 'absolute', zIndex: 3, left: 20, right: 20, bottom: 18, height: 68, boxSizing: 'border-box', border: `2.5px solid ${INK}`, borderRadius: 34, background: '#FFFFFF', padding: 4, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
      <span aria-hidden="true" style={{ position: 'absolute', inset: 4 }}>
        <motion.span initial={false} animate={{ x: at * 100 + '%' }} transition={spring.snappy} style={{ display: 'block', width: '25%', height: '100%', borderRadius: 28, background: INK }} />
      </span>
      {v.tabs.map((t, i) => (
        <button key={t.name} onClick={() => { t.go(); tick(5) }} aria-current={t.cur} style={{ position: 'relative', border: 0, background: 'none', padding: 0, color: i === at ? '#fff' : INK, font: `${t.w} 13px ${FONT}`, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
          <motion.svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill={t.fill} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ y: i === at ? [0, -4, 0] : 0 }} transition={{ duration: 0.3, ease: 'easeOut' }}><path d={t.d} /></motion.svg>
          {t.name}
        </button>
      ))}
    </motion.nav>
  )
}

export function StatusBar({ v }) {
  return (
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          zIndex: 4,
          left: 0,
          right: 0,
          top: 0,
          height: 44,
          boxSizing: 'border-box',
          padding: '6px 28px 0 34px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: v.barInk,
          transition: `color .12s linear ${v.barDelay}s`,
          font: `600 16px ${FONT}`,
          pointerEvents: 'none',
        }}
      >
        <span>20:41</span>
        <svg width={68} height="14" viewBox="0 0 68 14" fill="currentColor">
          <path d="M0 9h3v4H0zM5 6.500h3V13H5zM10 3.500h3V13h-3zM15 1h3v12h-3z" />
          <path d="M24 5a10 10 0 0 1 14 0l-1.800 1.800a7.500 7.500 0 0 0-10.400 0zM27.200 8.200a5.500 5.500 0 0 1 7.600 0L31 12z" />
          <path
            fillRule="evenodd"
            d="M46 1h16a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H46a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3zm0 1.500A1.500 1.500 0 0 0 44.500 4v6a1.500 1.500 0 0 0 1.500 1.500h16a1.500 1.500 0 0 0 1.500-1.500V4A1.500 1.500 0 0 0 62 2.500zM46 4h13v6H46zM66 5.500h1.500v3H66z"
          />
        </svg>
      </div>
  )
}
