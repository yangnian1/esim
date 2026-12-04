// node scripts/render-turkey-plan-card.mjs Airalo 5 7 output.webp
import sharp from 'sharp'
import { createElement as h } from 'react'
import { ImageResponse } from 'next/og.js'

const [provider, data, days, output] = process.argv.slice(2)
const palettes = {
  Airalo: { ink: '#0c4454', sky: '#fad881', hills: '#eeac69', water: '#51979b' },
  Ubigi: { ink: '#2b4052', sky: '#cbe9d9', hills: '#89c4ad', water: '#6599a2' },
}
if (!Object.hasOwn(palettes, provider) || !/^\d+(\.\d+)?$/.test(data) ||
    !/^[1-9]\d*$/.test(days) || !output?.endsWith('.webp')) {
  throw new Error('Usage: node scripts/render-turkey-plan-card.mjs <Airalo|Ubigi> <GB> <days> <output.webp>')
}

const { ink, sky, hills, water } = palettes[provider]
const artwork = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
  <defs><clipPath id="view"><circle cx="946" cy="332" r="217"/></clipPath></defs>
  <rect width="1200" height="675" fill="#f7f4ed"/>
  <path d="M70 470H612" stroke="${ink}" stroke-opacity=".27" stroke-width="2"/>
  <g clip-path="url(#view)">
    <rect x="720" y="110" width="460" height="450" fill="${sky}"/>
    <circle cx="1025" cy="206" r="43" fill="#fff0c9"/>
    <path d="M697 388Q746 352 776 355T866 337T956 348T1077 309T1190 325V510H697Z" fill="${hills}"/>
    <path d="M685 413Q754 381 813 390T926 389T1048 367T1180 358V503H685Z" fill="${ink}" opacity=".27"/>
    <path d="M697 418Q907 412 1190 395V566H697Z" fill="${water}"/>
    <g fill="none" stroke="${ink}">
      <path d="M699 398L1187 357" stroke-width="10"/>
      <path d="M820 412L820 280M1063 393L1063 259" stroke-width="11"/>
      <path d="M694 390Q769 369 820 280Q932 442 1063 259Q1109 322 1184 347" stroke-width="5"/>
      <path d="M758 366V392M784 346V390M849 315V385M878 340V381M907 356V378M935 363V376M963 360V373M993 346V370M1024 316V369M1094 296V364M1123 318V362" stroke-width="3"/>
    </g>
    <g stroke="#fff6df" stroke-width="3" fill="none" opacity=".7">
      <path d="M743 454Q828 445 916 449M968 438Q1047 430 1138 434M823 478Q921 469 1017 474M947 505Q1008 499 1071 504"/>
    </g>
  </g>
</svg>`

// Render the type as outlines with Next's bundled font. This also works with
// builds of librsvg that omit SVG text rendering.
const label = (value, left, top, fontSize, fontWeight = 400) => h('div', {
  style: { position: 'absolute', left, top, fontSize, fontWeight, lineHeight: 1, color: ink },
}, value)

const card = h('div', { style: { display: 'flex', width: '100%', height: '100%' } },
  h('img', { width: 1200, height: 675, src: `data:image/svg+xml;base64,${Buffer.from(artwork).toString('base64')}` }),
  label('Türkei', 68, 72, 52, 700),
  label(provider, 68, 155, 46),
  label(`${data} GB`, 61, 266, 148, 700),
  label(`${days} ${days === '1' ? 'Tag' : 'Tage'}`, 68, 502, 52),
)
const png = new ImageResponse(card, { width: 1200, height: 675 })
await sharp(Buffer.from(await png.arrayBuffer())).webp({ quality: 90 }).toFile(output)
