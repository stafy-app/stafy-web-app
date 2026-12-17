import type { Step } from 'react-joyride'
import type { TourKind } from './tourStore'

interface StepSpec {
  id: string
  /** CSS selector of the element to highlight; omitted or not visible = centred card. */
  selector?: string
  title: string
  content: string
  /** `activities`: the real "add your first activity" step, see TourTooltip. */
  gate?: 'activities'
}

const SPECS: Record<TourKind, StepSpec[]> = {
  company: [
    { id: 'welcome', title: 'Bun venit în Stafy', content: 'Un tur de un minut: îți arătăm unde găsești fiecare lucru. Îl poți închide oricând.' },
    { id: 'workspace', selector: '[data-tour="workspace"]', title: 'Companie și Personal', content: 'Companie e administrarea echipei. Personal e propriul tău pontaj, cu tarife și istoric separate.' },
    { id: 'month', selector: '[data-tour="month"]', title: 'Luna curentă', content: 'Toate cifrele de pe Acasă sunt pentru luna aleasă aici. O schimbi cu săgețile.' },
    {
      id: 'activities',
      selector: '[data-nav-to="/settings"]',
      title: 'Activitățile',
      content: 'Activitățile sunt ceea ce pontează angajații, de exemplu „Curs” sau „Administrativ”. Adaugă-ți prima activitate din Setări › Activități.',
      gate: 'activities',
    },
    { id: 'team', selector: '[data-nav-to="/team"]', title: 'Echipa ta', content: 'Aici inviți angajații și le setezi tarifele. Fiecare primește invitația pe email.' },
    { id: 'reports', selector: '[data-nav-to="/reports"]', title: 'Rapoarte', content: 'Generezi raportul lunar în PDF pentru fiecare angajat, cu bonusuri, gata de descărcat.' },
    { id: 'done', title: 'Ai terminat', content: 'Poți relua turul oricând din meniul contului, la „Tur ghidat”.' },
  ],
  personal: [
    { id: 'welcome', title: 'Spațiul tău personal', content: 'Aici îți pontezi orele și vezi cât ai câștigat. Un tur scurt te duce prin pagini.' },
    { id: 'new-entry', selector: '[data-tour="new-entry"]', title: 'Pontaj nou', content: 'Adaugi un pontaj sau pornești cronometrul. Pe telefon e butonul + din bara de jos.' },
    { id: 'balance', selector: '[data-tour="balance"]', title: 'Câștigul lunii', content: 'Suma brută acumulată luna aceasta, calculată din orele pontate și tarifele tale.' },
    { id: 'history', selector: '[data-nav-to="/me/history"]', title: 'Istoric', content: 'Toate pontajele, pe zile. Deschizi unul ca să-l editezi sau să-l ștergi.' },
    { id: 'rates', selector: '[data-nav-to="/me/rates"]', title: 'Tarife', content: 'Tariful tău pe fiecare activitate.' },
    { id: 'profile', selector: '[data-nav-to="/me/profile"]', title: 'Contul tău', content: 'Numele, parola și setările contului.' },
    { id: 'done', title: 'Ai terminat', content: 'Poți relua turul oricând din meniul contului, la „Tur ghidat”.' },
  ],
}

function visible(selector: string) {
  // The sidebar / top bar twins of a target are display:none on phones and come first in the DOM, so take the first one that is actually rendered.
  return [...document.querySelectorAll<HTMLElement>(selector)].find((el) => el.getClientRects().length > 0) ?? null
}

function inFixedParent(el: HTMLElement) {
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    if (getComputedStyle(node).position === 'fixed') return true
  }
  return false
}

/** Built when the tour starts: a step whose element is missing here (phone, other page) becomes a centred card instead of being skipped. */
export function buildSteps(kind: TourKind): Step[] {
  return SPECS[kind].map((spec) => {
    const el = spec.selector ? visible(spec.selector) : null
    return {
      id: spec.id,
      title: spec.title,
      content: spec.content,
      data: { gate: spec.gate },
      target: el ?? document.body,
      placement: el ? 'auto' : 'center',
      isFixed: !!el && inFixedParent(el),
    }
  })
}
