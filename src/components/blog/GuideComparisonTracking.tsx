'use client'

import type { MouseEvent, ReactNode } from 'react'
import { applyConsent, isPublicAnalyticsPage, measurementId, readConsent } from '@/lib/google-analytics'

export function GuideComparisonTracking({ slug, children }: { slug: string; children: ReactNode }) {
  function trackClick(event: MouseEvent<HTMLDivElement>) {
    if (event.button !== (event.type === 'auxclick' ? 1 : 0)) return
    if (!(event.target instanceof Element)) return
    const link = event.target.closest<HTMLAnchorElement>('a[href]')
    if (!link || link.origin !== location.origin || link.hasAttribute('download')) return
    if (readConsent() !== true || !isPublicAnalyticsPage()) return

    // The article's primary CTA identifies its comparison page. Inline and FAQ
    // links to a section of that page count as well.
    const hub = event.currentTarget.querySelector<HTMLAnchorElement>('a[data-comparison-cta]')
    if (!hub || hub.origin !== link.origin || hub.pathname.replace(/\/$/, '') !== link.pathname.replace(/\/$/, '')) return

    applyConsent(true)
    window.gtag?.('event', 'guide_comparison_click', {
      send_to: measurementId,
      article_slug: slug,
      link_placement: link === hub ? 'cta' : 'inline',
      link_url: hub.origin + hub.pathname,
      page_location: location.origin + location.pathname,
    })
  }

  return <div onClickCapture={trackClick} onAuxClickCapture={trackClick}>{children}</div>
}
