import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { InfoTip } from '@stafy/components/ui/InfoTip'
import { Tabs } from '@stafy/components/ui/Tabs'
import { SubscriptionSection } from '@stafy/components/settings/SubscriptionSection'
import { useMediaQuery } from '@stafy/hooks/useMediaQuery'
import { useProfile } from '@stafy/hooks/useProfile'
import { useTopBar } from '@stafy/hooks/useTopBar'
import { ICONS } from '@stafy/lib/icons'
import { isCompanyManager } from '@stafy/utils/companyRole'
import { BTN_SOFT } from '@stafy/features/settings/components/buttons'
import { AccountSettings } from '@stafy/features/settings/components/AccountSettings'
import { ActivitiesList } from '@stafy/features/settings/components/ActivitiesList'
import { CompanySettings } from '@stafy/features/settings/components/CompanySettings'
import { SecuritySettings } from '@stafy/features/settings/components/SecuritySettings'
import { startTour } from '@stafy/features/tour/tourStore'
import { SettingsRow, SettingsRows } from '@stafy/features/settings/components/SettingsCard'
import { CARD } from '@stafy/components/ui/Card'

interface Section {
  id: string
  label: string
  tip?: string
  node: ReactNode
}

/** Settings: every section on one scrolling page; the sticky tabs follow the section in view and jump to the chosen one. */
export default function SettingsPage({ personal = false }: { personal?: boolean }) {
  useTopBar({ title: personal ? 'Profil' : 'Setări' })
  const { data: profile } = useProfile()
  const phone = useMediaQuery('(max-width: 767px)')

  const sections = useMemo<Section[]>(
    () => [
      { id: 'account', label: 'Cont', node: <AccountSettings personal={personal} /> },
      ...(personal ? [] : [{ id: 'company', label: 'Companie', node: <CompanySettings /> }]),
      ...(!personal && isCompanyManager(profile?.role)
        ? [{ id: 'subscription', label: 'Abonament', node: <SubscriptionCard /> }]
        : []),
      ...(personal
        ? []
        : [
            {
              id: 'activities',
              label: 'Activități',
              tip: 'Activitățile pe care angajații pot avea tarif. Lângă fiecare vezi câți angajați au tarif sau pontaje pe ea; una folosită nu se poate șterge.',
              node: <ActivitiesList />,
            },
          ]),
      { id: 'security', label: 'Securitate', node: <SecuritySettings /> },
      ...(phone
        ? [
            {
              id: 'help',
              label: 'Ajutor',
              node: (
                <SettingsRows>
                  <SettingsRow
                    title="Tur ghidat"
                    sub="Un tur scurt prin pagini"
                    action={
                      <button type="button" onClick={() => startTour(personal ? 'personal' : 'company')} className={BTN_SOFT}>
                        Pornește
                      </button>
                    }
                  />
                </SettingsRows>
              ),
            },
          ]
        : []),
      ...(phone && !personal
        ? [
            {
              id: 'audit',
              label: 'Audit',
              node: (
                <SettingsRows>
                  <SettingsRow
                    title="Jurnal de acțiuni"
                    sub="Tarife, corecturi, invitații și ștergeri din companie"
                    action={
                      <Link to="/audit" className={`${BTN_SOFT} gap-1`}>
                        Deschide
                        <ICONS.chevronRight className="size-3.5" />
                      </Link>
                    }
                  />
                </SettingsRows>
              ),
            },
          ]
        : []),
    ],
    [profile?.role, phone, personal],
  )

  const [active, setActive] = useState(sections[0].id)
  // Clicking a tab scrolls smoothly; ignore the observer meanwhile so the tab doesn't flicker through the sections in between.
  const lockUntil = useRef(0)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntil.current) return
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActive(top.target.id.replace('set-', ''))
      },
      { rootMargin: '-130px 0px -65% 0px' },
    )
    sections.forEach((s) => {
      const el = document.getElementById(`set-${s.id}`)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [sections])

  const go = (id: string) => {
    setActive(id)
    lockUntil.current = Date.now() + 700
    document.getElementById(`set-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="mx-auto flex max-w-[820px] flex-col gap-4">
      <div className="sticky top-16 z-[4] -mx-1 bg-page px-1 pt-2 md:top-14">
        <Tabs label="Secțiuni" value={active} onChange={go} tabs={sections.map((s) => ({ value: s.id, label: s.label }))} />
      </div>
      {sections.map((s, i) => (
        <div key={s.id} className="flex flex-col gap-4">
          <h2 id={`set-${s.id}`} className={`m-0 flex scroll-mt-36 md:scroll-mt-28 items-center gap-1.5 px-0.5 text-base font-bold tracking-[-0.01em] text-ink ${i ? 'mt-10' : 'mt-2'}`}>
            {s.label}
            {s.tip && <InfoTip size={14} text={s.tip} />}
          </h2>
          {s.node}
        </div>
      ))}
      <div aria-hidden="true" className="h-[30vh]" />
    </div>
  )
}

function SubscriptionCard() {
  return (
    <section className={`${CARD} px-5 py-5 sm:px-7 sm:py-6`}>
      <SubscriptionSection />
    </section>
  )
}

/** `/me/profile`: the account and security sections of Setări, without the company ones. */
export function PersonalSettingsPage() {
  return <SettingsPage personal />
}
