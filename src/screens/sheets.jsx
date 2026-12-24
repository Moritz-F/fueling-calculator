// Alles, was sich von unten über einen Screen schiebt
import { Fragment, motion, animate, spring, easeOut, fadeIn, Icon, Roll, Cta, OutlineCta, Pill, Round, Check, Switch, Num, Wheel, Food, Sugar, Term, Op, Count, Sheet } from '../ui.jsx'
import { INK, YELLOW, PAPER, MUTED, EDGE, FONT } from '../tokens.js'

export function TimeSheet({ v }) {
  return (
      <Sheet onClose={v.closeTime} title="Wo und wann?">
        <label
          className="fld"
          style={{ display: 'block', boxSizing: 'border-box', minWidth: 0, borderRadius: 20, padding: '11px 14px 9px', background: PAPER, marginTop: 14 }}
        >
          <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, lineHeight: 1.2, color: MUTED }}>
            <span>Startort</span>
            <span>{v.ortNote}</span>
          </span>
          <input
            value={v.ort}
            onChange={v.setOrt}
            style={{ width: '100%', height: 32, border: 0, padding: 0, background: 'none', color: INK, font: `700 20px ${FONT}`, outline: 'none' }}
          />
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4, marginTop: 16 }}>
          {v.days.map((d, idx) => (
            <button
              key={idx}
              onClick={d.pick}
              aria-pressed={d.on}
              aria-label={d.label}
              style={{
                height: 72,
                border: 0,
                borderRadius: 20,
                padding: 0,
                background: d.bg,
                color: d.ink,
                font: `500 15px/1.3 ${FONT}`,
                cursor: 'pointer',
                transition: v.tr,
              }}
            >
              {d.wd}
              <strong style={{ display: 'block', fontSize: 20 }}>{d.d}</strong>
            </button>
          ))}
        </div>
        <div style={{ position: 'relative', margin: '20px 0 22px', height: 220, display: 'flex', justifyContent: 'center', gap: 24 }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, top: 84, height: 52, borderRadius: 26, background: PAPER }} />
          <strong aria-hidden="true" style={{ position: 'absolute', left: '50%', top: 88, transform: 'translateX(-50%)', fontSize: 28, lineHeight: '42px' }}>
            :
          </strong>
          {v.wheels.map((w) => <Wheel key={w.name} {...w} scale={v.scale} />)}
        </div>
        <Cta onClick={v.closeTime}>{v.timeCta}</Cta>
      </Sheet>
  )
}

export function EditSheet({ v }) {
  return (
      <Sheet onClose={v.closeSheet} title={v.edit.title}>
        {v.editNum && (
          <>
            <p style={{ margin: '8px 0 0', fontSize: 16, lineHeight: 1.35, color: MUTED }}>{v.edit.help}</p>
            <div style={{ margin: '24px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <Round onPress={v.edit.less} label="Weniger" icon="M5 12h14" size={56} />
              <label
                className="fld"
                style={{ flex: 1, minWidth: 0, height: 84, borderRadius: 20, background: PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                <input
                  aria-label="Wert"
                  inputMode="decimal"
                  value={v.edit.v}
                  onChange={v.edit.set}
                  onFocus={(e) => e.target.select()}
                  onKeyDown={(e) => e.key === 'Enter' && v.closeSheet()}
                  style={{
                    width: 104,
                    border: 0,
                    padding: 0,
                    background: 'none',
                    color: INK,
                    font: `700 44px ${FONT}`,
                    letterSpacing: '-0.03em',
                    textAlign: 'right',
                    outline: 'none',
                  }}
                />
                <span style={{ fontSize: 18, color: MUTED }}>{v.edit.unit}</span>
              </label>
              <Round onPress={v.edit.more} label="Mehr" icon="M12 5v14M5 12h14" size={56} />
            </div>
          </>
        )}
        {v.asks.map((a, idx) => (
          <div key={idx} style={{ margin: '14px 0 24px' }}>
            <p style={{ margin: '0 0 12px' }}>
              <strong style={{ display: 'block', fontSize: 18, lineHeight: 1.25 }}>{a.name}</strong>
              <span style={{ fontSize: 16, color: MUTED }}>{a.note}</span>
            </p>
            <Switch options={a.opts} h={50} />
            {a.show && (
              <motion.label
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={fadeIn}
                className="fld"
                style={{ display: 'block', boxSizing: 'border-box', minWidth: 0, borderRadius: 20, padding: '11px 14px 9px', background: PAPER, marginTop: 8 }}
              >
                <span style={{ display: 'block', fontSize: 15, lineHeight: 1.2, color: MUTED }}>{a.label}</span>
                <Num value={a.v} onChange={a.set} unit={a.unit} size={24} />
              </motion.label>
            )}
          </div>
        ))}
        <Cta onClick={v.closeSheet}>Übernehmen</Cta>
      </Sheet>
  )
}

export function InfoSheet({ v }) {
  return (
      <Sheet onClose={v.closeSheet} title={v.infoTitle}>
        {v.infoG && (
          <>
            <div style={{ margin: '18px 0 0', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <Term value={`${v.rate} g/h`}>pro Stunde</Term>
              <Op>×</Op>
              <Term value={`${v.durDe} h`}>unterwegs</Term>
              <Op>=</Op>
              <Term value={`${v.need} g`}>dein Bedarf</Term>
            </div>
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45, marginBottom: 22 }}>{v.infoGText}</p>
            {v.hasSug && (
              <>
                <Sugar g={v.sug.g} f={v.sug.f} w={v.sug.w} label={v.sug.label} h={30} />
                <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45 }}>
                  Verhältnis {v.sugRatio}. {v.sugNote}
                </p>
              </>
            )}
            <div style={{ marginTop: 22 }}>
              <OutlineCta onClick={v.toAll}>Ganze Herleitung ansehen</OutlineCta>
            </div>
          </>
        )}
        {v.infoW && (
          <>
            <div style={{ margin: '18px 0 0', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <Term value={`${v.lost} l`} est="1">
                schwitzt du aus
              </Term>
              <Op>−</Op>
              <Term value={`${v.spare} l`}>darf dir am Ende fehlen</Term>
            </div>
            <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.45, marginBottom: 22 }}>{v.infoWText}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Cta onClick={v.toSweat}>Schweißrate eintragen</Cta>
              <OutlineCta onClick={v.toAll}>Ganze Herleitung ansehen</OutlineCta>
            </div>
          </>
        )}
      </Sheet>
  )
}

export function SportsSheet({ v }) {
  return (
      <Sheet onClose={v.closeSheet} title="Deine Sportarten">
        <p style={{ margin: '4px 0 12px', fontSize: 16, lineHeight: 1.35, color: MUTED }}>Wähle, was du regelmäßig machst. Nur das steht dann bei der Planung.</p>
        <div style={{ margin: `0 -${EDGE}px 20px` }}>
          {v.sportsAll.map((p, idx) => (
            <button
              key={idx}
              className="row"
              onClick={p.swap}
              aria-pressed={p.has}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                width: '100%',
                minHeight: 72,
                boxSizing: 'border-box',
                padding: `6px ${EDGE}px`,
                border: 0,
                color: INK,
                font: `400 16px/1.3 ${FONT}`,
                textAlign: 'left',
                background: '#FFFFFF',
                cursor: 'pointer',
                transition: v.tr,
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 96 58" width={60} height="36" style={{ flex: 'none', display: 'block' }}>
                <path d={p.icon} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <strong style={{ flex: 1, fontSize: 18 }}>{p.name}</strong>
              <Check on={p.has} />
            </button>
          ))}
        </div>
        <Cta onClick={v.closeSheet}>Fertig</Cta>
      </Sheet>
  )
}

export function ProductSheet({ v }) {
  return (
      <Sheet onClose={v.closeSheet} title={v.pd.name}>
        <div style={{ margin: '14px 0 0', display: 'flex', alignItems: 'center', gap: 18 }}>
          <Food item={v.pd} w={50} h={84} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: '0 0 12px', fontSize: 16 }}>{v.pd.sub}</p>
            <Sugar g={v.pd.sg} f={v.pd.sf} w={v.pd.sw} label={v.pd.slabel} h={26} />
          </div>
        </div>
        <Count title="Davon Fruktose" sub={v.pd.src} value={`${v.pd.fr} g`} onLess={v.pd.frLess} onMore={v.pd.frMore} less="Ein Gramm weniger" more="Ein Gramm mehr" />
        <Count title="Im Vorrat" sub="So viele hast du zu Hause" value={v.pd.n} onLess={v.pd.nLess} onMore={v.pd.nMore} less="Eins weniger" more="Eins mehr" />
        <div style={{ marginTop: 24 }}>
          <Cta onClick={v.closeSheet}>Fertig</Cta>
        </div>
      </Sheet>
  )
}

export function DeleteSheet({ v }) {
  return (
      <Sheet onClose={v.closeSheet} title={v.delTitle}>
        <p style={{ margin: '8px 0 22px', fontSize: 16, lineHeight: 1.4 }}>{v.delText}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Cta onClick={v.delGo}>{v.delCta}</Cta>
          <OutlineCta onClick={v.closeSheet}>Behalten</OutlineCta>
        </div>
      </Sheet>
  )
}

export function AddSheet({ v }) {
  return (
      <Sheet onClose={v.closeAdd} title="Frisch eingekauft?">
        {v.hasEmpty && (
          <>
            <h3 style={{ margin: '14px 0 4px', fontSize: 16 }}>Wieder da</h3>
            {v.empties.map((e, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 14, minHeight: 60, fontSize: 16, lineHeight: 1.3 }}>
                <Food item={e} w={28} h={47} />
                <span style={{ flex: 1 }}>
                  <strong style={{ display: 'block', fontSize: 18 }}>{e.name}</strong>
                  {e.note}
                </span>
                <Pill onClick={e.back}>Ist da</Pill>
              </div>
            ))}
          </>
        )}
        <h3 style={{ margin: '20px 0 10px', fontSize: 16 }}>Neues Produkt</h3>
        <label className="fld" style={{ display: 'block', boxSizing: 'border-box', minWidth: 0, borderRadius: 20, padding: '11px 14px 9px', background: PAPER }}>
          <span style={{ display: 'block', fontSize: 15, lineHeight: 1.2, color: MUTED }}>Name</span>
          <input
            value={v.addForm.name}
            onChange={v.setAddName}
            style={{ width: '100%', height: 32, border: 0, padding: 0, background: 'none', color: INK, font: `700 20px ${FONT}`, outline: 'none' }}
          />
        </label>
        <div style={{ margin: '6px 0 0', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6 }}>
          <label className="fld" style={{ display: 'block', boxSizing: 'border-box', minWidth: 0, borderRadius: 20, padding: '11px 14px 9px', background: PAPER }}>
            <span style={{ display: 'block', fontSize: 15, lineHeight: 1.2, color: MUTED }}>Kohlenhydrate</span>
            <Num value={v.addForm.g} onChange={v.setAddG} unit="g pro Stück" size={20} />
          </label>
          <label className="fld" style={{ display: 'block', boxSizing: 'border-box', minWidth: 0, borderRadius: 20, padding: '11px 14px 9px', background: PAPER }}>
            <span style={{ display: 'block', fontSize: 15, lineHeight: 1.2, color: MUTED }}>davon Zucker</span>
            <Num value={v.addForm.z} onChange={v.setAddZ} unit="g pro Stück" size={20} />
          </label>
        </div>
        <p style={{ margin: '8px 0 14px', fontSize: 15, lineHeight: 1.35, color: MUTED }}>Beides steht auf der Packung. {v.addGuess}</p>
        <div role="group" aria-label="Anzahl" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 16 }}>
          <strong style={{ flex: 1, fontSize: 18 }}>Wie viele hast du?</strong>
          <Round onPress={v.addLess} label="Eins weniger" icon="M5 12h14" size={48} />
          <strong style={{ minWidth: 28, textAlign: 'center', fontSize: 24 }}><Roll value={v.addForm.n} /></strong>
          <Round onPress={v.addMore} label="Eins mehr" icon="M12 5v14M5 12h14" size={48} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <Switch options={v.addCats} h={48} />
        </div>
        <Cta onClick={v.saveAdd} disabled={v.addBad}>
          In den Vorrat legen
        </Cta>
      </Sheet>
  )
}

function SentCheck() {
  return (
    <motion.svg aria-hidden="true" width="32" height="32" viewBox="0 0 30 30" initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={spring.pop} style={{ overflow: 'visible' }}>
      <circle cx="15" cy="15" r="13" fill={INK} />
      <motion.path d="M9 15l4 4 8-9" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25, delay: 0.12, ease: 'easeOut' }} />
    </motion.svg>
  )
}

export function SendSheet({ v }) {
  return (
      <Sheet onClose={v.closeSheet} title="Unterwegs erinnern">
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 20 }}>
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={v.sentOk ? { rotate: [0, -7, 6, -4, 2, 0] } : { rotate: 0 }}
            transition={{ duration: 0.45 }}
            style={{ flex: 'none', boxSizing: 'border-box', width: 132, height: 188, borderRadius: 26, background: INK, padding: '10px 10px 22px' }}
          >
            <div
              style={{
                boxSizing: 'border-box',
                height: '100%',
                borderRadius: 14,
                background: YELLOW,
                padding: '12px 10px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: 15 }}>{v.alarm.clock} h</span>
              <strong style={{ fontSize: 18, lineHeight: 1.15 }}>{v.alarm.name}</strong>
              <strong style={{ fontSize: 28, lineHeight: 1, letterSpacing: '-0.03em' }}>{v.alarm.g} g</strong>
            </div>
          </motion.div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.4 }}>
            <strong>{v.alarm.n} Erinnerungen</strong>
            <br />
            Zur richtigen Zeit steht auf dem Display, was dran ist und wie viel.
          </p>
        </div>
        <div style={{ minHeight: 150 }}>
        {v.notSent && (
          <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Cta onClick={v.toGarmin} busy={v.sending}>{v.sendCta}</Cta>
            <OutlineCta onClick={v.toPhone}>Lieber vom Handy erinnern lassen</OutlineCta>
          </div>
        )}
        {v.sentOk && (
          <>
            <p role="status" style={{ margin: '24px 0 14px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 700 }}>
              <SentCheck />
              {v.sentText}
            </p>
            <Cta onClick={v.sentDone}>Zurück zum Plan</Cta>
          </>
        )}
        </div>
      </Sheet>
  )
}

export function AskSheet({ v }) {
  return (
      <Sheet onClose={v.closeSheet} title="Frag nach">
        <p style={{ margin: '4px 0 0', fontSize: 15, lineHeight: 1.35, color: MUTED }}>Eine KI antwortet mit den Zahlen aus deinem Plan. Sie kann sich irren.</p>
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 16, lineHeight: 1.4 }}>
          {v.talk.map((m, idx) => (
            <Fragment key={idx}>
              <motion.p initial={{ opacity: 0, y: 12, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring.snappy} style={{ transformOrigin: '100% 100%', margin: 0, alignSelf: 'flex-end', maxWidth: 280, borderRadius: '22px 22px 4px 22px', background: INK, color: '#FFFFFF', padding: '11px 16px' }}>
                {m.q}
              </motion.p>
              <motion.p initial={{ opacity: 0, y: 12, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...spring.snappy, delay: 0.32 }} style={{ transformOrigin: '0 100%', margin: '0 0 8px', alignSelf: 'flex-start', maxWidth: 300, borderRadius: '22px 22px 22px 4px', background: PAPER, padding: '11px 16px' }}>
                {m.a}
              </motion.p>
            </Fragment>
          ))}
          {v.quick.map((k, idx) => (
            <button
              key={idx}
              onClick={k.go}
              style={{
                alignSelf: 'flex-start',
                minHeight: 46,
                border: '2px solid #141D38',
                borderRadius: 23,
                background: 'none',
                color: INK,
                padding: '0 16px',
                font: `600 16px ${FONT}`,
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              {k.q}
            </button>
          ))}
        </div>
        <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
          <label
            className="fld"
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              height: 54,
              boxSizing: 'border-box',
              padding: '0 18px',
              borderRadius: 27,
              background: PAPER,
            }}
          >
            <input
              aria-label="Eigene Frage"
              placeholder="Eigene Frage"
              value={v.qa}
              onChange={v.setQa}
              onKeyDown={(e) => e.key === 'Enter' && v.sendQa()}
              style={{ width: '100%', border: 0, background: 'none', color: INK, font: `400 16px ${FONT}`, outline: 'none' }}
            />
          </label>
          <button
            onClick={v.sendQa}
            aria-label="Frage senden"
            style={{ flex: 'none', width: 54, height: 54, border: 0, borderRadius: 27, background: INK, color: '#FFFFFF', padding: 15, cursor: 'pointer' }}
          >
            <Icon d="M12 20V5M5 11l7-7 7 7" w={2.8} size={24} />
          </button>
        </div>
      </Sheet>
  )
}
