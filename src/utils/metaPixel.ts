/**
 * Meta Pixel. Sin VITE_META_PIXEL_ID no carga nada.
 * El Purchase lo manda también el backapp por la Conversions API con el mismo eventID,
 * así Meta lo deduplica.
 */
type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; loaded: boolean; version: string; push: unknown }

declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

const PIXEL_ID = (import.meta.env.VITE_META_PIXEL_ID as string) || ''

export function initPixel() {
  if (!PIXEL_ID || window.fbq) return
  // Snippet oficial de Meta, sin el PageView: lo manda el router en cada navegación.
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  } as Fbq
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = window._fbq = fbq
  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)
  fbq('init', PIXEL_ID)
}

export function track(event: string, data?: Record<string, unknown>, eventID?: string) {
  if (!window.fbq) return
  window.fbq('track', event, data ?? {}, eventID ? { eventID } : undefined)
}

function cookie(name: string): string | undefined {
  return document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1]
}

/** Datos que el backapp necesita para que la CAPI empate con el navegador. */
export function metaContext() {
  const fbclid = new URLSearchParams(location.search).get('fbclid')
  return {
    eventId: crypto.randomUUID(),
    fbp: cookie('_fbp'),
    fbc: cookie('_fbc') ?? (fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined),
    url: location.href,
  }
}
