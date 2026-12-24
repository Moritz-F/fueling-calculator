// Alle Bewegungen der App an einem Ort. Wer das Tempo ändern will, ändert es hier.
export const spring = {
  // Schalter, Reiter, Häkchen: schnell, mit einem kleinen Nachfedern
  snappy: { type: 'spring', stiffness: 520, damping: 32, mass: 0.9 },
  // Etwas landet oder poppt auf
  pop: { type: 'spring', stiffness: 560, damping: 20, mass: 0.8 },
  // Ganze Seiten und Sheets: zügig, ohne Überschwingen
  page: { type: 'spring', stiffness: 380, damping: 38, mass: 0.9 },
  sheet: { type: 'spring', stiffness: 420, damping: 38, mass: 0.9 },
  // Ziffern
  digit: { type: 'spring', stiffness: 520, damping: 36, mass: 0.7 },
}
export const easeOut = [0.2, 0.8, 0.2, 1]
export const fadeIn = { duration: 0.2, ease: easeOut }
export const fadeOut = { duration: 0.11, ease: 'easeIn' }

// Kurzer Tick beim Einrasten, wo das Gerät es kann (Android). iPhones ignorieren das einfach.
export const tick = (ms = 5) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms) } catch { /* egal */ } }

// Wie zwei Screens ineinander übergehen
const TABS = ['start', 'vorrat', 'plaene', 'profil']
const DEPTH = { start: 0, vorrat: 0, plaene: 0, profil: 0, danach: 1, wizard: 2, plan: 2, anpassen: 3, mix: 3, packen: 3, fahrt: 3, warum: 3 }
export function transitionFor(from, to, editing) {
  if (to === 'rechnen') return 'grow'
  if (from === 'rechnen' || (from === 'anpassen' && to === 'plan' && !editing)) return 'rise'
  if (TABS.includes(from) && TABS.includes(to)) return 'tab'
  // Beim Anpassen liegt der Schritt über der Liste, beim Planen darunter
  const d = (s) => (s === 'wizard' && editing ? 4 : DEPTH[s])
  if (d(from) === d(to)) return 'push' // mischen, packen, Fahrplan führen vorwärts
  return d(to) > d(from) ? 'push' : 'pop'
}

export const screenVariants = {
  enter: (t) => ({
    tab: { opacity: 0, y: 10 },
    push: { x: '100%', zIndex: 2 },
    pop: { x: '-26%', zIndex: 0 },
    grow: { clipPath: 'inset(calc(100% - 157px) 0px 0px 0px round 28px 28px 0px 0px)', zIndex: 2 },
    rise: { clipPath: 'inset(100% 0px 0px 0px round 0px 0px 0px 0px)', zIndex: 2 },
  })[t],
  in: (t) => ({
    tab: { opacity: 1, y: 0, transition: { duration: 0.24, ease: easeOut } },
    push: { x: '0%', zIndex: 2, transition: spring.page },
    pop: { x: '0%', zIndex: 0, transition: spring.page },
    grow: { clipPath: 'inset(calc(0% - 0px) 0px 0px 0px round 0px 0px 0px 0px)', zIndex: 2, transition: { duration: 0.5, ease: [0.3, 0, 0.1, 1] } },
    rise: { clipPath: 'inset(0% 0px 0px 0px round 0px 0px 0px 0px)', zIndex: 2, transition: { duration: 0.8, ease: [0.45, 0, 0.1, 1] } },
  })[t],
  out: (t) => ({
    tab: { opacity: 0, transition: fadeOut },
    push: { x: '-26%', zIndex: 0, transition: spring.page },
    pop: { x: '100%', zIndex: 2, transition: spring.page },
    // Fast unsichtbar bewegt, damit der alte Screen stehen bleibt, bis der neue ihn ganz deckt
    grow: { opacity: 0.99, zIndex: 0, transition: { duration: 0.55 } },
    rise: { opacity: 0.99, zIndex: 0, transition: { duration: 0.85 } },
  })[t],
}
