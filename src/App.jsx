import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Planner } from './planner.js'
import { screenVariants, transitionFor } from './motion.js'
import { Wizard, Berechnen } from './screens/planen.jsx'
import { Plan, Anpassen, Mischen, Packen, Fahrplan, Herleitung } from './screens/plan.jsx'
import { Start, Plaene, Vorrat, Profil, NachDerTour, TabBar, StatusBar } from './screens/app.jsx'
import * as S from './screens/sheets.jsx'

const SCREENS = { start: Start, wizard: Wizard, rechnen: Berechnen, plan: Plan, anpassen: Anpassen, mix: Mischen, packen: Packen, fahrt: Fahrplan, warum: Herleitung, plaene: Plaene, vorrat: Vorrat, profil: Profil, danach: NachDerTour }

// Bühne: Am Handy füllt die App den ganzen Bildschirm, am Rechner steht sie als 390 × 844 in der Mitte.
// Gestaltet ist alles auf 390 Breite, der Rest ist ein Maßstab.
function measure() {
  const w = innerWidth, h = innerHeight, framed = w >= 560
  if (framed) { const scale = Math.min(1, (h - 32) / 844); return { framed, scale, w: 390, h: 844, x: (w - 390 * scale) / 2, y: (h - 844 * scale) / 2, top: 0 } }
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;padding-top:env(safe-area-inset-top)'; document.body.append(probe)
  const notch = parseFloat(getComputedStyle(probe).paddingTop) || 0; probe.remove()
  const scale = Math.min(w / 390, h / 716), top = Math.max(14, notch / scale + 4) - 44
  return { framed, scale, w: w / scale, h: h / scale, x: 0, y: 0, top }
}
function useStage() {
  const [stage, set] = useState(measure)
  useEffect(() => {
    // Die Bildschirmtastatur soll das Layout nicht zusammenschieben
    const on = () => { const el = document.activeElement; if (innerWidth < 560 && el?.tagName === 'INPUT' && el.type !== 'range') return; set(measure()) }
    addEventListener('resize', on); document.addEventListener('focusout', on)
    return () => { removeEventListener('resize', on); document.removeEventListener('focusout', on) }
  }, [])
  return stage
}

export default function App() {
  // ?start=plan öffnet direkt einen bestimmten Screen, zum Vorführen und Aufnehmen
  const app = useMemo(() => new Planner({ start: new URLSearchParams(location.search).get('start') || location.hash.slice(1) || 'start' }), [])
  useSyncExternalStore(app.subscribe, app.snapshot)
  const stage = useStage(), v = app.renderVals()
  v.H = stage.h - stage.top; v.scale = stage.scale
  const route = /^s[1-5]$/.test(v.scr) ? 'wizard' : v.scr, last = useRef(route), move = useRef('tab'), editing = useRef(false)
  if (last.current !== route) { move.current = transitionFor(last.current, route, editing.current || v.inEdit); last.current = route }
  editing.current = v.inEdit
  v.barDelay = { rise: 0.62, grow: 0.3, push: 0.1, pop: 0.1 }[move.current] ?? 0 // Uhrzeit und Akku wechseln die Farbe, wenn die neue Fläche oben ankommt
  const Screen = SCREENS[route] ?? Start
  const sheets = [['addOpen', S.AddSheet], ['timeOpen', S.TimeSheet], ['editOpen', S.EditSheet], ['sendOpen', S.SendSheet], ['askOpen', S.AskSheet], ['infoOpen', S.InfoSheet], ['sportsOpen', S.SportsSheet], ['prodOpen', S.ProductSheet], ['delOpen', S.DeleteSheet]]
  return (
    <MotionConfig reducedMotion="user">
      <div className={'viewport ' + (stage.framed ? 'framed' : 'phone')}>
        <div className="stage" style={{ left: stage.x, top: stage.y, width: stage.w, height: stage.h, transform: `scale(${stage.scale})` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: stage.top, bottom: 0 }}>
            <AnimatePresence initial={false} custom={move.current}>
              <motion.div key={route} custom={move.current} variants={screenVariants} initial="enter" animate="in" exit="out" style={{ position: 'absolute', inset: 0, background: '#FFFFFF', overflow: 'hidden' }}>
                <Screen v={v} rise={move.current === 'rise'} />
              </motion.div>
            </AnimatePresence>
            <AnimatePresence initial={false}>{v.showTabs && <TabBar key="tabs" v={v} />}</AnimatePresence>
            {sheets.map(([k, Sheet]) => <AnimatePresence key={k}>{v[k] && <Sheet key={k} v={v} />}</AnimatePresence>)}
            <div id="over" />
            {stage.framed && <StatusBar v={v} />}
          </div>
        </div>
      </div>
    </MotionConfig>
  )
}
