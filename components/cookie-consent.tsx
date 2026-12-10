"use client"

import Link from "next/link"
import { useEffect, useState, type MouseEvent, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  ACCEPT_LABEL,
  DECISION_KEY,
  MEASUREMENT_SENTENCE,
  PREFERENCES_EVENT,
  PREFERENCES_HASH,
  REFUSE_LABEL,
  SWITCH_KEY,
  barDue,
  measurementAllowed,
  parseDecision,
  resolveSwitch,
  serializeDecision,
} from "@/lib/cookie-consent.mjs"

// Sözleşme Seti v3.0 (Kaan, 9 Dec 2026): the site's cookie bar. Everything that measures the visit (Vercel
// Analytics and its custom events, Web Vitals, the contact counter) is passed in as children and mounted only when
// lib/cookie-consent.mjs allows it. While AppConfig legal_v3_enabled is off the site measures exactly as before; once
// it is on, the bar asks, and "Kabul et" and "Reddet" are the same button side by side. The choice stays in this
// browser (no account on the site); "Çerez tercihleri" (CookiePreferencesLink) opens the bar again.

type Decision = ReturnType<typeof parseDecision>
type Switch = ReturnType<typeof resolveSwitch>

const read = (key: string) => { try { return window.localStorage.getItem(key) } catch { return null } }
const write = (key: string, value: string) => { try { window.localStorage.setItem(key, value) } catch { /* private mode */ } }

export function CookieConsent({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ sw: Switch; decision: Decision } | null>(null)
  const [reopened, setReopened] = useState(false)

  useEffect(() => {
    let live = true
    const decision = parseDecision(read(DECISION_KEY))
    const remembered = read(SWITCH_KEY)
    fetch("/api/legal-state", { credentials: "omit" })
      .then(response => (response.ok ? response.json() : null))
      .then(body => (typeof body?.legalV3Enabled === "boolean" ? body.legalV3Enabled : null))
      .catch(() => null)
      .then(answer => {
        if (!live) return
        const sw = resolveSwitch(answer, remembered)
        if (sw.source === "read") write(SWITCH_KEY, String(sw.enabled))
        setState({ sw, decision })
      })
    const open = () => setReopened(true)
    const onHash = () => { if (window.location.hash === PREFERENCES_HASH) open() }
    onHash()
    window.addEventListener("hashchange", onHash)
    window.addEventListener(PREFERENCES_EVENT, open)
    return () => {
      live = false
      window.removeEventListener("hashchange", onHash)
      window.removeEventListener(PREFERENCES_EVENT, open)
    }
  }, [])

  const choose = (granted: boolean) => {
    if (!state) return
    const wasMeasuring = measurementAllowed(state.sw, state.decision)
    const serialized = serializeDecision(granted)
    write(DECISION_KEY, serialized)
    setState({ ...state, decision: parseDecision(serialized) })
    setReopened(false)
    if (window.location.hash === PREFERENCES_HASH) window.history.replaceState(null, "", window.location.pathname + window.location.search)
    // Scripts that already loaded cannot be unloaded: a "Reddet" after measuring starts the page again without them.
    if (!granted && wasMeasuring) window.location.reload()
  }

  const allowed = state ? measurementAllowed(state.sw, state.decision) : false
  const showBar = state !== null && (barDue(state.sw, state.decision) || reopened)
  return (
    <>
      {allowed ? children : null}
      {showBar ? (
        <section aria-label="Çerez tercihleri" data-testid="cookie-bar" className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-4">
          <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-background p-4 text-foreground shadow-lg sm:flex sm:items-center sm:gap-6 sm:p-5">
            <div className="text-sm leading-relaxed">
              <p>{MEASUREMENT_SENTENCE}</p>
              <p className="mt-1 text-muted-foreground">
                İzin vermesen de site aynı çalışır.{" "}
                <Link href="/gizlilik-ve-kvkk#bolum-d" className="underline underline-offset-2 hover:text-foreground">Ayrıntılar</Link>
              </p>
            </div>
            {/* Equal visibility: one variant, one size, one width for both answers. */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-0 sm:w-64 sm:shrink-0">
              <Button type="button" variant="outline" size="lg" className="min-h-11 w-full text-base" onClick={() => choose(false)}>{REFUSE_LABEL}</Button>
              <Button type="button" variant="outline" size="lg" className="min-h-11 w-full text-base" onClick={() => choose(true)}>{ACCEPT_LABEL}</Button>
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}

/** "Çerez tercihleri": opens the bar again from anywhere (the footer is the LEGAL lane's place for it). */
export function CookiePreferencesLink({ className }: { className?: string }) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    window.dispatchEvent(new Event(PREFERENCES_EVENT))
  }
  return <a href={PREFERENCES_HASH} className={className} onClick={onClick}>Çerez tercihleri</a>
}
