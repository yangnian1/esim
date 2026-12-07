// The CMS keeps absolute image URLs for sitemaps, social previews and the editor.
// Give next/image a local path when the image is part of this deployment.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.helloesims.com').replace(/\/$/, '')

export function blogImageSrc(url: string): string {
  return url.startsWith(`${siteUrl}/images/blog/`) ? url.slice(siteUrl.length) : url
}
