export const measurementId = 'G-8ZDT0V4BXW'
export const consentKey = 'helloesims.analytics-consent.v1'
const disableFlag = `ga-disable-${measurementId}` as const

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    [disableFlag]?: boolean
  }
}

// This first-party bootstrap queues consent defaults without contacting Google.
export const analyticsHead = `<script id="analytics-consent-default" data-measurement-id="${measurementId}">window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});</script>`

let sessionChoice: boolean | null = null

export function readConsent(): boolean | null {
  try {
    const stored = localStorage.getItem(consentKey)
    return stored === 'granted' ? true : stored === 'denied' ? false : null
  } catch {
    return sessionChoice
  }
}

export function saveConsent(granted: boolean) {
  sessionChoice = granted
  try {
    localStorage.setItem(consentKey, granted ? 'granted' : 'denied')
  } catch {
    // The visitor can still choose for this document if storage is unavailable.
  }
  applyConsent(granted)
}

export function isPublicAnalyticsPage() {
  return !location.pathname.endsWith('/preview') && !new URLSearchParams(location.search).has('token')
}

export function applyConsent(granted: boolean | null) {
  const currentTag = document.getElementById('google-analytics-tag')
  if (!granted || !isPublicAnalyticsPage()) {
    window[disableFlag] = true
    if (currentTag) {
      window.gtag?.('consent', 'update', { analytics_storage: 'denied' })
      for (const name of ['_ga', `_ga_${measurementId.slice(2)}`]) {
        document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`
      }
      // Unload the previously permitted library and its history listeners.
      location.reload()
    }
    return
  }
  if (currentTag || !window.gtag) return

  window[disableFlag] = false
  window.gtag('consent', 'update', { analytics_storage: 'granted' })
  window.gtag('js', new Date())
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_domain: 'none',
    cookie_expires: 180 * 24 * 60 * 60,
    // A preview referrer can contain the private CMS preview token.
    ...(document.referrer.includes('/preview') ? { page_referrer: '' } : {}),
  })
  const tag = document.createElement('script')
  tag.id = 'google-analytics-tag'
  tag.async = true
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  document.head.appendChild(tag)
}
