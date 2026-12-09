// The site's measurement choice (Sözleşme Seti v3.0, Kaan 9 Dec 2026: "Sitede çerez çubuğu ... 'Kabul et' ve
// 'Reddet' aynı görünürlükte. PostHog ve Meta reklam ölçümü yalnız izin verene çalışsın"; Metin 3, Bölüm C madde 3
// and Bölüm D). The same rule as the app (yikat-app mobile/src/features/legal/measurementConsent.ts):
//   - a choice made on this browser decides, even after the switch went off again (a "Reddet" is never undone);
//   - without a choice, only a switch known to be off lets measurement run (the site as it is today);
//   - with the switch on and no choice, the bar is shown and nothing measures until "Kabul et".
// Pure, no imports: checked by `node --test`.

/** The consent sentence, word for word, and the id the app records for it (yikat-app lib/legal-versions.ts). */
export const MEASUREMENT_SENTENCE = "Uygulamayı ve siteyi nasıl kullandığımın ölçülmesine ve verdiğim siparişin, beni Yıkat'a getiren reklamla eşleştirilmesine izin veriyorum."
export const MEASUREMENT_VERSION = 'MEASUREMENT_V3_0'
export const ACCEPT_LABEL = 'Kabul et'
export const REFUSE_LABEL = 'Reddet'

export const DECISION_KEY = 'yikat:cerez:v3'
export const SWITCH_KEY = 'yikat:cerez:switch'
/** Opens the bar again from a link anywhere on the site (href="#cerez-tercihleri"). */
export const PREFERENCES_HASH = '#cerez-tercihleri'
export const PREFERENCES_EVENT = 'yikat:cerez-tercihleri'

/** @returns {{ granted: boolean, version: string, decidedAt: string } | null} */
export function parseDecision(raw) {
  if (!raw) return null
  try {
    const value = JSON.parse(raw)
    if (typeof value?.granted !== 'boolean' || value.version !== MEASUREMENT_VERSION || typeof value.decidedAt !== 'string' || !Number.isFinite(Date.parse(value.decidedAt))) return null
    return { granted: value.granted, version: value.version, decidedAt: value.decidedAt }
  } catch { return null }
}

export function serializeDecision(granted, now = new Date()) {
  return JSON.stringify({ granted, version: MEASUREMENT_VERSION, decidedAt: now.toISOString() })
}

/**
 * The switch from this visit's answer (null = no answer) and the last one this browser saw.
 * @returns {{ enabled: boolean, source: 'read' | 'cache' | 'none' }}
 */
export function resolveSwitch(answer, remembered) {
  if (answer === true || answer === false) return { enabled: answer, source: 'read' }
  if (remembered === 'true' || remembered === 'false') return { enabled: remembered === 'true', source: 'cache' }
  return { enabled: false, source: 'none' }
}

export function measurementAllowed(sw, decision) {
  if (decision) return decision.granted
  return !sw.enabled && sw.source !== 'none'
}

export function barDue(sw, decision) {
  return sw.enabled && decision === null
}
