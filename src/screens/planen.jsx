// Planung: fünf Schritte in einem festen Rahmen, danach die Berechnung
import { AnimatePresence, motion, useRef, useState, spring, easeOut, fadeIn, fadeOut, tick, HEAD, ICON, Icon, Roll, Swap, Cta, OutlineCta, Pill, RoundNav, Round, Check, Switch, Field, Food, FigureShape, Figure, Tile, Row, Sheet, Over } from '../ui.jsx'
import { INK, YELLOW, PAPER, MUTED, GREY, NIGHT, EDGE, FONT } from '../tokens.js'

const STEPS = { s1: Daten, s2: Tour, s3: Wetter, s4: Intensitaet, s5: VorratWahl }
const FOOT = 112
const BIG = { fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.05em', lineHeight: 0.9 }
// Freiraum zwischen zwei Gruppen. Auf kleinen Handys gibt er zuerst nach
const Air = ({ n = 1 }) => <span aria-hidden="true" style={{ flex: `${n} 1 0`, minHeight: 12 }} />

// Kopf, Fortschritt und Hauptknopf bleiben stehen, nur der Inhalt dazwischen gleitet weiter
export function Wizard({ v }) {
  const s = v.scr, Body = STEPS[s], n = v.wiz.n, last = useRef(n), dir = useRef(1), nx = v.nx[s]
  if (last.current !== n) { dir.current = n > last.current ? 1 : -1; last.current = n }
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', background: '#FFFFFF', color: INK }}>
      <div style={{ flex: 'none', height: 92, boxSizing: 'border-box', padding: `48px ${EDGE}px 0`, display: 'flex', alignItems: 'center', gap: 20 }}>
        <RoundNav onClick={v.wiz.back} label={v.wiz.backText} icon={ICON.back} />
        {v.inWiz ? (
          <>
            <div role="img" aria-label={v.wiz.head} style={{ flex: 1, display: 'flex', gap: 4 }}>
              {v.wiz.bars.map((b, i) => (
                <span key={i} style={{ flex: 1, height: 5, borderRadius: 3, background: GREY, overflow: 'hidden' }}>
                  <motion.span initial={false} animate={{ x: i < n ? '0%' : '-101%' }} transition={{ duration: 0.34, ease: easeOut }} style={{ display: 'block', height: '100%', borderRadius: 3, background: INK }} />
                </span>
              ))}
            </div>
            <RoundNav onClick={v.wizClose} label={v.wizCloseText} icon={ICON.close} />
          </>
        ) : <span style={{ color: MUTED }}>{v.wiz.head}</span>}
      </div>
      <div style={{ position: 'relative', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <AnimatePresence initial={false} custom={dir.current}>
          <motion.div
            key={s}
            custom={dir.current}
            variants={{ enter: (d) => ({ x: d * 56, opacity: 0 }), in: { x: 0, opacity: 1, transition: { x: spring.page, opacity: { duration: 0.18, delay: 0.05 } } }, out: (d) => ({ x: d * -40, opacity: 0, transition: fadeOut }) }}
            initial="enter" animate="in" exit="out"
            style={{ position: 'absolute', inset: 0, bottom: FOOT, display: 'flex', flexDirection: 'column' }}
          >
            <h1 style={{ flex: 'none', margin: `32px ${EDGE}px 0`, fontSize: 30, ...HEAD }}>{v.wiz.title}</h1>
            <Body v={v} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div style={{ position: 'absolute', left: EDGE, right: EDGE, bottom: 28 }}>
        <Cta onClick={nx.go} disabled={s === 's5' && v.stockEmpty}>{nx.t}</Cta>
      </div>
    </div>
  )
}

export function Daten({ v }) {
  return (
    <div className="scroll" style={{ flex: 1, minHeight: 0, padding: '20px 0 0', display: 'flex', flexDirection: 'column' }}>
      {v.data.map((d) => (
        <Row key={d.name} name={d.name} note={d.why} onClick={d.open} label={d.label} grow>
          <span style={{ whiteSpace: 'nowrap', color: MUTED }}><strong style={{ fontSize: 24, letterSpacing: '-0.02em', color: INK }}><Roll value={d.v} /></strong> {d.unit}</span>
        </Row>
      ))}
      <p style={{ flex: 'none', margin: `12px ${EDGE}px 0`, fontSize: 15, lineHeight: 1.35, color: MUTED }}>≈ heißt geschätzt. Tippe an, was sich geändert hat.</p>
    </div>
  )
}

const Route = ({ v, size }) => (
  <svg aria-hidden="true" viewBox="4 0 106 100" width={size} height={size * 0.94} style={{ flex: 'none', display: 'block' }}>
    <motion.path d={v.routeAll} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: easeOut }} />
  </svg>
)

export function Tour({ v }) {
  const [route, setRoute] = useState(false), n = v.sports.length
  return (
    <div style={{ flex: 1, minHeight: 0, padding: `31px ${EDGE}px 0`, display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))${v.canAdd ? ' 60px' : ''}`, gap: 8 }}>
        {v.sports.map((p) => (
          <button key={p.name} onClick={p.pick} aria-pressed={p.on} style={{ height: 100, border: 0, borderRadius: 20, padding: 0, background: p.on ? INK : PAPER, color: p.on ? '#FFFFFF' : INK, font: `600 ${n > 3 ? 15 : 16}px ${FONT}`, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, transition: v.tr }}>
            <svg aria-hidden="true" viewBox="0 0 96 58" width={66} height={40} style={{ display: 'block' }}><path d={p.icon} fill="none" stroke="currentColor" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
            {p.name}
          </button>
        ))}
        {v.canAdd && <button onClick={v.openSports} aria-label="Sportart hinzufügen" style={{ height: 100, border: 0, borderRadius: 20, padding: 0, background: PAPER, color: INK, cursor: 'pointer', display: 'grid', placeItems: 'center' }}><Icon d={ICON.plus} /></button>}
      </div>
      <Air n={3} />
      <div style={{ flex: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Round onPress={v.durLess} label="15 Minuten weniger" icon={ICON.minus} />
          <strong style={{ fontSize: 84, ...BIG }}><Roll value={v.dur} /></strong>
          <Round onPress={v.durMore} label="15 Minuten mehr" icon={ICON.plus} />
        </div>
        <p style={{ margin: '12px 0 0', textAlign: 'center' }}>Stunden unterwegs</p>
      </div>
      <Air n={3} />
      <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Tile label={v.gpxOn ? 'Ostsee-Runde, aus deiner GPX-Datei' : 'Strecke eingeben oder GPX importieren'} onClick={() => setRoute(true)}>{v.prof.km.v} km, {v.prof.hm.v} Höhenmeter</Tile>
        <Tile label={'Start in ' + v.ort} onClick={v.openTime}><Swap align="start">{v.startText}</Swap></Tile>
      </div>
      <Air n={2} />
      <AnimatePresence>{route && <RouteSheet key="route" v={v} onClose={() => setRoute(false)} />}</AnimatePresence>
    </div>
  )
}

function RouteSheet({ v, onClose }) {
  return (
    <Over><Sheet title="Strecke" onClose={onClose}>
      {v.gpxOn ? (
        <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={fadeIn} style={{ margin: '20px 0 24px', display: 'flex', alignItems: 'center', gap: 20 }}>
          <Route v={v} size={104} />
          <p style={{ margin: 0 }}>
            <strong style={{ fontSize: 18 }}>Ostsee-Runde</strong><br />{v.prof.km.v} km, {v.prof.hm.v} Höhenmeter<br />
            <button onClick={v.gpx} style={{ minHeight: 44, border: 0, background: 'none', padding: 0, color: 'inherit', font: `400 16px ${FONT}`, textDecoration: 'underline', textUnderlineOffset: 4, cursor: 'pointer' }}>Route entfernen</button>
          </p>
        </motion.div>
      ) : (
        <>
          <OutlineCta onClick={v.gpx} style={{ marginTop: 20 }}>GPX-Route importieren</OutlineCta>
          <p style={{ margin: '28px 0 10px', color: MUTED }}>Oder von Hand</p>
        </>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {!v.gpxOn && <><Field p={v.prof.km} label="Distanz" /><Field p={v.prof.hm} label="Höhenmeter" /></>}
        <div style={{ gridColumn: '1 / -1' }}><Field p={v.prof.v} label="Tempo" /></div>
      </div>
      <p style={{ margin: '10px 0 24px', fontSize: 15, lineHeight: 1.35, color: MUTED }}>{v.tourNote}</p>
      <Cta onClick={onClose}>Übernehmen</Cta>
    </Sheet></Over>
  )
}

// Sonne und Wolke tauschen bei 20 Grad. Die Sonne wächst mit der Temperatur
function Sky({ sunny, temp }) {
  const pop = { initial: { scale: 0.4, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.6, opacity: 0, transition: fadeOut }, transition: spring.pop }
  return (
    <span style={{ display: 'grid', justifyItems: 'end', width: 76, height: 64 }}><AnimatePresence initial={false}>
      {sunny ? (
        <motion.svg key="sun" {...pop} aria-hidden="true" viewBox="0 0 64 64" width="64" height="64" style={{ gridArea: '1 / 1', display: 'block', overflow: 'visible' }}>
          <motion.path d="M32 4V11M32 53V60M4 32H11M53 32H60M12 12L17 17M47 47L52 52M52 12L47 17M17 47L12 52" stroke={INK} strokeWidth={4} strokeLinecap="round" animate={{ rotate: (temp - 20) * 11.25 }} transition={spring.page} style={{ transformOrigin: '32px 32px', transformBox: 'view-box' }} />
          <motion.circle cx="32" cy="32" r="14" fill={YELLOW} stroke={INK} strokeWidth={3.5} animate={{ scale: 0.95 + Math.max(0, temp - 20) * 0.016 }} transition={spring.snappy} />
        </motion.svg>
      ) : (
        <motion.svg key="cloud" {...pop} aria-hidden="true" viewBox="0 0 76 64" width="76" height="64" style={{ gridArea: '1 / 1', display: 'block' }}>
          <path d="M48 4V9M66 10L62 14M74 26H69M31 9L34 13" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <circle cx="49" cy="27" r="13" fill={YELLOW} stroke={INK} strokeWidth={3.5} />
          <motion.path initial={{ x: -10 }} animate={{ x: 0 }} transition={{ ...spring.page, delay: 0.05 }} d="M18 58A12 12 0 0 1 16 34A16 16 0 0 1 46 30A14 14 0 0 1 52 58Z" fill="#FFFFFF" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        </motion.svg>
      )}
    </AnimatePresence></span>
  )
}

// Vorhersage als Kurve oder, nach „Anpassen“, ein Regler an derselben Stelle
function WeatherControl({ v }) {
  const last = v.hours.length - 1
  return (
    <div style={{ flex: 'none', position: 'relative', height: 124 }}>
      <AnimatePresence initial={false}>
        {v.auto ? (
          <motion.svg key="auto" exit={{ opacity: 0, transition: fadeOut }} role="img" aria-label="Temperatur im Verlauf der Tour" viewBox="0 0 390 124" preserveAspectRatio="none" height="124" style={{ position: 'absolute', left: 0, top: 0, width: '100%', display: 'block' }}>
            <motion.path d={v.tarea} fill={PAPER} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.1 }} />
            <motion.path d={v.tline} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: easeOut, delay: 0.05 }} />
            {v.hours.map((h, i) => (
              <motion.g key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ ...fadeIn, delay: 0.12 + i * 0.05 }}>
                {(i === 0 || i === last) && <><circle cx={h.x} cy={h.y} r="6" fill={INK} /><text x={h.x} y={h.ly - 2} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{h.t}</text></>}
                <text x={h.x} y="108" textAnchor="middle" fontSize="15" fill={MUTED}>{h.h}</text>
              </motion.g>
            ))}
          </motion.svg>
        ) : (
          <motion.div key="adj" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: fadeOut }} transition={fadeIn} style={{ position: 'absolute', left: EDGE, right: EDGE, top: 24 }}>
            <input type="range" aria-label="Temperatur" min="0" max="36" step="1" value={v.temp} onChange={v.setTemp} style={{ display: 'block', width: '100%', height: 44, margin: 0, cursor: 'pointer' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', color: MUTED }}><span>0 °C</span><span>36 °C</span></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Wetter({ v }) {
  const pad = { flex: 'none', padding: `0 ${EDGE}px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ ...pad, marginTop: 12 }}>
        <button onClick={v.openTime} aria-label={v.span + ', Ort und Startzeit ändern'} style={{ minHeight: 44, border: 0, padding: 0, background: 'none', color: MUTED, font: `400 16px/1.35 ${FONT}`, textAlign: 'left', cursor: 'pointer' }}>{v.span}</button>
        <Pill onClick={v.toggleAdj}><Swap>{v.adjText}</Swap></Pill>
      </div>
      <Air n={2} />
      <div style={pad}>
        <strong style={{ marginLeft: -4, fontSize: 124, whiteSpace: 'nowrap', ...BIG }}><Roll value={v.temp} />°</strong>
        <Sky sunny={v.sunny} temp={v.temp} />
      </div>
      <p style={{ flex: 'none', margin: `10px ${EDGE}px 0`, fontSize: 18 }}><Swap block align="start" id={v.feel}><strong>{v.feel}.</strong> {v.drink}.</Swap></p>
      <Air n={2} />
      <WeatherControl v={v} />
      <Air n={3} />
      <div style={{ flex: 'none', padding: `0 ${EDGE}px`, display: 'flex', alignItems: 'center', gap: 24 }}>
        {v.gpxOn && (
          <svg role="img" aria-label="Deine Route, der Abschnitt mit Gegenwind ist dunkel" viewBox="4 0 106 100" width="96" height="92" style={{ flex: 'none', display: 'block' }}>
            <motion.path d={v.routeAll} fill="none" stroke={GREY} strokeWidth={8} strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: easeOut, delay: 0.1 }} />
            <motion.path d={v.wind.head} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: 0.5 }} />
          </svg>
        )}
        <p style={{ margin: 0 }}><strong style={{ fontSize: 18 }}>{v.winds[0].km} Gegenwind</strong><br />15 km/h aus Westen{v.windMin > 0 && <>, kostet<br />dich etwa {v.windMin} min</>}</p>
      </div>
      <Air n={3} />
    </div>
  )
}

export function Intensitaet({ v }) {
  const row = (on) => ({ flex: `${on ? 1.65 : 1} 1 0`, minHeight: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 20, border: 0, padding: `0 ${EDGE}px`, background: on ? YELLOW : '#FFFFFF', color: INK, font: `400 16px/1.35 ${FONT}`, textAlign: 'left', cursor: 'pointer', transition: 'flex .45s var(--spring), background-color .15s' })
  const name = (on) => ({ display: 'block', fontSize: on ? 30 : 20, lineHeight: 1.15, letterSpacing: '-0.01em', transition: 'font-size .45s var(--spring)' })
  const own = v.ownWatt, draw = { flex: 'none', width: 96, display: 'grid', justifyItems: 'center' }
  return (
    <div style={{ flex: 1, minHeight: 0, marginTop: 24, display: 'flex', flexDirection: 'column' }}>
      {v.levels.map((l, i) => {
        const on = l.on && !own
        return (
          <button key={l.name} className="flat" onClick={() => { l.pick(); tick(6) }} aria-pressed={on} style={row(on)}>
            <span style={draw}><Figure i={i} kind={l.kind} live={on} width={on ? 104 : 72} figure={v.figure} /></span>
            <span style={{ flex: 1, minWidth: 0 }}><strong style={name(on)}>{l.name}</strong>{on && <>{l.desc}{v.rad && <><br />≈ {v.prof.watt.v} Watt</>}</>}</span>
          </button>
        )
      })}
      {v.rad && (
        <button className="flat" onClick={v.pickWatt} aria-pressed={own} style={row(own)}>
          <span style={draw}><Icon d="M13 3L5 14h6l-1 7 8-11h-6z" size={own ? 46 : 34} w={1.9} /></span>
          <span style={{ flex: 1, minWidth: 0 }}><strong style={name(own)}>{own ? v.prof.watt.v + ' Watt' : 'Eigene Watt'}</strong>{own && <>Dein Zielwert, wie „{v.lvlName}“</>}</span>
          <Icon className="go" d={own ? ICON.edit : ICON.go} size={22} />
        </button>
      )}
    </div>
  )
}

// Suchen und Hinzufügen sind zwei getrennte Knöpfe. Die Suche klappt erst beim Antippen auf
export function StockBar({ v, title, size = 20 }) {
  const [find, setFind] = useState(false), close = () => { setFind(false); v.setQ({ target: { value: '' } }) }
  return (
    <div style={{ height: 48, display: 'flex', alignItems: 'center', gap: 8 }}>
      {find ? (
        <motion.label className="fld" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={fadeIn} style={{ flex: 1, minWidth: 0, height: 48, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, borderRadius: 24, background: PAPER, padding: '0 4px 0 16px' }}>
          <Icon d={ICON.find} size={22} />
          <input autoFocus aria-label="Vorrat durchsuchen" placeholder="Vorrat durchsuchen" value={v.q} onChange={v.setQ} onKeyDown={(e) => e.key === 'Escape' && close()} style={{ flex: 1, minWidth: 0, border: 0, background: 'none', color: INK, font: `400 16px ${FONT}`, outline: 'none' }} />
          <button onClick={close} aria-label="Suche schließen" style={{ flex: 'none', width: 44, height: 44, border: 0, background: 'none', padding: 12, color: 'inherit', cursor: 'pointer' }}><Icon d={ICON.close} size={20} /></button>
        </motion.label>
      ) : (
        <>
          {title}
          <RoundNav onClick={() => setFind(true)} label="Vorrat durchsuchen" icon={ICON.find} />
          <Pill onClick={v.openAdd} label="Neues Produkt hinzufügen" style={{ padding: '0 18px 0 12px' }}><Icon d={ICON.plus} size={22} />Neu</Pill>
        </>
      )}
    </div>
  )
}
export const NoHit = ({ v }) => (
  <div style={{ padding: `8px ${EDGE}px` }}>
    <p style={{ margin: '0 0 14px' }}>Das ist noch nicht in deinem Vorrat.</p>
    <OutlineCta onClick={v.openAdd}>{v.addName}</OutlineCta>
  </div>
)

const BOTTLES = 'Was kommt in die Flaschen?', KIND = { mix: 'eigener Mix', pulver: 'Fertigpulver', wasser: 'nur Wasser' }
export function VorratWahl({ v }) {
  const [bottles, setBottles] = useState(false), foods = v.groups.filter((g) => g.name !== BOTTLES)
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 'none', padding: `31px ${EDGE}px 0` }}>
        <Tile label="In die Flaschen" onClick={() => { v.setQ({ target: { value: '' } }); setBottles(true) }}>{v.bot0 ? `${v.nB} × ${v.mixInfo.ml} ml, ${KIND[v.bot0]}` : 'Noch nichts'}</Tile>
        <div style={{ marginTop: 24 }}><StockBar key={String(bottles)} v={v} title={<strong style={{ flex: 1, fontSize: 20 }}>Dein Vorrat</strong>} /></div>
      </div>
      <div className="scroll" style={{ flex: 1, minHeight: 0, marginTop: 16, paddingTop: 4 }}>
        {foods.map((g) => (
          <section key={g.name} style={{ paddingBottom: 24 }}>
            <h2 style={{ margin: `0 ${EDGE}px 4px`, fontSize: 15, fontWeight: 400, color: MUTED }}>{g.name}</h2>
            {g.rows.map((r) => (
              <button key={r.name} className="row" onClick={() => { r.toggle(); tick(6) }} aria-pressed={r.on} style={{ width: '100%', height: 64, border: 0, background: '#FFFFFF', padding: `0 ${EDGE}px`, display: 'flex', alignItems: 'center', gap: 18, font: `400 16px/1.35 ${FONT}`, textAlign: 'left', cursor: 'pointer' }}>
                <span style={{ opacity: r.on ? 1 : 0.5, transition: 'opacity .2s' }}><Food item={r} w={28} h={46} /></span>
                <span style={{ flex: 1, minWidth: 0, color: r.on ? INK : MUTED, transition: 'color .2s' }}><strong style={{ fontSize: 18 }}>{r.name}</strong>{r.left === 'leer' && <><br />Leer. Antippen, wenn wieder da</>}</span>
                <Check on={r.on} size={28} />
              </button>
            ))}
          </section>
        ))}
        {!foods.length && <NoHit v={v} />}
      </div>
      {v.stockWarn && <p role="status" style={{ flex: 'none', margin: `10px ${EDGE}px 0`, fontWeight: 600 }}>{v.stockNote}</p>}
      <AnimatePresence>{bottles && <BottleSheet key="bottles" v={v} onClose={() => setBottles(false)} />}</AnimatePresence>
    </div>
  )
}

function BottleSheet({ v, onClose }) {
  const g = v.groups.find((x) => x.name === BOTTLES)
  return (
    <Over><Sheet title="In die Flaschen" onClose={onClose}>
      {v.bot0 && <><div style={{ margin: '20px 0 8px' }}><Switch options={v.botOpts} h={50} /></div><p style={{ margin: 0, color: MUTED }}>{v.botHint}</p></>}
      <div style={{ margin: '18px 0 22px' }}>
        {g?.rows.map((r) => (
          <button key={r.name} className="row" onClick={r.toggle} aria-pressed={r.on} style={{ width: '100%', height: 72, border: 0, background: '#FFFFFF', color: INK, padding: 0, display: 'flex', alignItems: 'center', gap: 18, font: `400 16px/1.35 ${FONT}`, textAlign: 'left', cursor: 'pointer' }}>
            <Food item={r} w={32} h={54} />
            <span style={{ flex: 1, minWidth: 0 }}><strong style={{ display: 'block', fontSize: 18 }}>{r.name}</strong>{r.note}</span>
            <Check on={r.on} size={28} />
          </button>
        ))}
      </div>
      <Cta onClick={onClose}>Übernehmen</Cta>
    </Sheet></Over>
  )
}

export function Berechnen({ v }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: INK, color: '#FFFFFF' }}>
      <h1 style={{ position: 'absolute', left: EDGE, top: 96, margin: 0, fontSize: 30, ...HEAD }}>Dein Plan entsteht</h1>
      <p aria-hidden="true" style={{ position: 'absolute', left: EDGE - 6, top: 142, margin: 0, fontSize: 116, lineHeight: 1, fontWeight: 800, fontStretch: '116%', letterSpacing: '-0.05em', whiteSpace: 'nowrap', color: YELLOW }}>
        {v.ride.g}<span style={{ fontSize: 54, letterSpacing: 0 }}> g</span>
      </p>
      <p role="status" style={{ position: 'absolute', left: EDGE, top: 268, margin: 0, fontSize: 18 }}><Swap align="start">{v.ride.text}</Swap></p>
      <svg aria-hidden="true" viewBox="0 -90 390 380" preserveAspectRatio="xMidYMax slice" height="380" style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', display: 'block' }}>
        <defs><clipPath id="ridden"><rect x="0" y="-90" width={v.ride.w} height="500" /></clipPath></defs>
        <path d={v.area} fill={NIGHT} /><rect x="0" y="200" width="390" height="210" fill={NIGHT} />
        <path d={v.line} fill="none" stroke="#4F5B80" strokeWidth={3} />
        <path d={v.line} fill="none" stroke={YELLOW} strokeWidth={5} clipPath="url(#ridden)" />
        {v.ride.stops.map((s, i) => (
          <g key={i} transform={s.at}>
            <motion.g initial={false} animate={{ scale: s.pop, rotate: s.pop ? 0 : -25 }} transition={spring.pop} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
              <path d={s.d1} fill={s.f1} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              <path d={s.d2} fill={s.f2} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              <path d={s.d3} fill={s.f3} stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            </motion.g>
          </g>
        ))}
        <g transform={v.ride.at}><FigureShape f={v.ride.fig} dark /></g>
      </svg>
    </div>
  )
}
